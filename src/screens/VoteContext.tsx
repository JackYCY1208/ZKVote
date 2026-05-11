// src/context/VoteContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import { useAccount, useWriteContract } from 'wagmi';
import { VotingABI } from '../config/VotingABI';

const CONTRACT_ADDRESS = '0xf1DC65a5Dc78Dd25Ee54F42D402c40Db0266D873' as `0x${string}`;

interface Vote {
  id: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  candidates: string[];
  status: '進行中' | '已結束';
  votes: Record<number, number>;
  totalVotes: number;
  remaining: string;
  votedAddresses: string[];
}

interface VoteContextType {
  votes: Vote[];
  addVote: (voteData: any) => Promise<void>;
  castVote: (voteId: number, candidateIndex: number) => Promise<void>;
  voteHistory: any[];
  isLoading: boolean;
}

const VoteContext = createContext<VoteContextType | null>(null);

export const VoteProvider = ({ children }: { children: React.ReactNode }) => {
  const [votes, setVotes] = useState<Vote[]>([]);
  const [voteHistory, setVoteHistory] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();

  // ==================== 精準倒數計時器（顯示秒數） ====================
  useEffect(() => {
    const updateRemainingTime = () => {
      const now = Math.floor(Date.now() / 1000);

      setVotes(prev => prev.map(vote => {
        const endTime = Math.floor(new Date(vote.endTime).getTime() / 1000);
        
        let remaining = '進行中';
        let status: '進行中' | '已結束' = '進行中';

        if (now >= endTime) {
          remaining = '已結束';
          status = '已結束';
        } else {
          const diff = endTime - now;
          const days = Math.floor(diff / 86400);
          const hours = Math.floor((diff % 86400) / 3600);
          const minutes = Math.floor((diff % 3600) / 60);
          const seconds = diff % 60;

          if (days > 0) {
            remaining = `${days}天 ${hours}小時 ${minutes}分`;
          } else if (hours > 0) {
            remaining = `${hours}小時 ${minutes}分 ${seconds}秒`;
          } else if (minutes > 0) {
            remaining = `${minutes}分 ${seconds}秒`;
          } else {
            remaining = `${seconds}秒`;
          }
        }

        return { 
          ...vote, 
          remaining, 
          status 
        };
      }));
    };

    // 立即執行一次
    updateRemainingTime();

    // 每 3 秒更新一次（更即時顯示秒數）
    const interval = setInterval(updateRemainingTime, 3000);

    return () => clearInterval(interval);
  }, []);

  // ==================== 建立投票 ====================
  const addVote = async (newVoteData: any) => {
    if (!address) {
      Alert.alert('錯誤', '請先連接錢包');
      return;
    }

    setIsLoading(true);
    try {
      const startTimestamp = Math.floor(new Date(newVoteData.startTime).getTime() / 1000);
      const endTimestamp = Math.floor(new Date(newVoteData.endTime).getTime() / 1000);

      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: VotingABI,
        functionName: 'createVote',
        args: [
          newVoteData.title,
          newVoteData.description,
          BigInt(startTimestamp),
          BigInt(endTimestamp),
          newVoteData.candidates,
        ],
        gas: 8000000n,
      });

      console.log('✅ 建立投票交易送出成功！ Hash:', hash);

      Alert.alert('上鏈成功', `投票活動已送出！\nHash: ${hash.slice(0, 12)}...`);

      const newVote: Vote = {
        id: Date.now(),
        ...newVoteData,
        status: '進行中',
        votes: {},
        totalVotes: 0,
        remaining: '進行中',
        votedAddresses: [],
      };

      setVotes(prev => [newVote, ...prev]);
    } catch (error: any) {
      console.error(error);
      if (error.message?.includes('User rejected')) {
        Alert.alert('交易被拒絕', '您取消了建立投票');
      } else {
        Alert.alert('建立失敗', error.message || '請檢查網路或 Gas');
      }
    } finally {
      setIsLoading(false);
    }
  };

  // ==================== 投票 ====================
  const castVote = async (voteId: number, candidateIndex: number) => {
    if (!address) {
      Alert.alert('錯誤', '請先連接錢包');
      return;
    }

    setIsLoading(true);
    try {
      const hash = await writeContractAsync({
        address: CONTRACT_ADDRESS,
        abi: VotingABI,
        functionName: 'castVote',
        args: [BigInt(voteId), BigInt(candidateIndex)],
        gas: 5000000n,
      });

      console.log('✅ 投票交易送出成功！ Hash:', hash);

      Alert.alert('投票成功', `已投票給候選人 ${candidateIndex + 1}！`);

      setVotes(prev => prev.map(vote => {
        if (vote.id === voteId) {
          const newVotes = { ...vote.votes };
          newVotes[candidateIndex] = (newVotes[candidateIndex] || 0) + 1;
          return {
            ...vote,
            votes: newVotes,
            totalVotes: vote.totalVotes + 1,
            votedAddresses: [...(vote.votedAddresses || []), address],
          };
        }
        return vote;
      }));

      setVoteHistory(prev => [...prev, {
        voteId,
        voteTitle: votes.find(v => v.id === voteId)?.title || '',
        candidate: votes.find(v => v.id === voteId)?.candidates[candidateIndex] || '',
        timestamp: new Date().toISOString(),
        address
      }]);
    } catch (error: any) {
      console.error('投票失敗:', error);
      if (error.message?.includes('User rejected')) {
        Alert.alert('交易被拒絕', '您取消了投票');
      } else {
        Alert.alert('投票失敗', error.message || '請檢查網路或 Gas');
      }
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <VoteContext.Provider value={{ 
      votes, 
      addVote, 
      castVote, 
      voteHistory,
      isLoading 
    }}>
      {children}
    </VoteContext.Provider>
  );
};

export const useVotes = () => {
  const context = useContext(VoteContext);
  if (!context) throw new Error("useVotes must be used within VoteProvider");
  return context;
};