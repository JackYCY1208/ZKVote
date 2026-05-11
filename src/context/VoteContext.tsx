// src/context/VoteContext.tsx
import React, { createContext, useContext, useState, useEffect } from 'react';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useAccount, useWriteContract, useReadContracts, useSwitchChain } from 'wagmi';
import { useZK } from './ZKContext';
import { VotingABI } from '../config/VotingABI';

const CONTRACT_ADDRESS = '0xec02EDC9aDF07590c7243e41b08b5F477403d0a2' as `0x${string}`;

const VOTED_STORAGE_KEY = '@voted_votes';
const HISTORY_STORAGE_KEY = '@vote_history';

interface Vote {
  id: number;
  title: string;
  description: string;
  startTime: string;
  endTime: string;
  candidates: string[];
  status: '未開始' | '進行中' | '已結束';
  votes: Record<number, number>;
  totalVotes: number;
  remaining: string;
  votedAddresses: string[];
}

interface VoteHistory {
  voteId: number;
  voteTitle: string;
  candidate: string;
  timestamp: string;
  address: string;
  txHash: string;
}

interface VoteContextType {
  votes: Vote[];
  addVote: (voteData: any) => Promise<void>;
  castVote: (voteId: number, candidateIndex: number, groupMembers?: string[]) => Promise<void>;
  deleteVote: (voteId: number) => void;
  refreshVotes: () => Promise<void>;
  voteHistory: VoteHistory[];
  isLoading: boolean;
}

const VoteContext = createContext<VoteContextType | null>(null);

export const VoteProvider = ({ children }: { children: React.ReactNode }) => {
  const [votes, setVotes] = useState<Vote[]>([]);
  const [votedSet, setVotedSet] = useState<Set<string>>(new Set());
  const [voteHistory, setVoteHistory] = useState<VoteHistory[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const { address } = useAccount();
  const { writeContractAsync } = useWriteContract();
  const { switchChainAsync } = useSwitchChain();
  const { generateVoteProof } = useZK();

  // 載入本地資料
  useEffect(() => {
    const loadData = async () => {
      try {
        const savedVoted = await AsyncStorage.getItem(VOTED_STORAGE_KEY);
        if (savedVoted) setVotedSet(new Set(JSON.parse(savedVoted)));

        const savedHistory = await AsyncStorage.getItem(HISTORY_STORAGE_KEY);
        if (savedHistory) setVoteHistory(JSON.parse(savedHistory));
      } catch (e) {}
    };
    loadData();
  }, []);

  const saveVotedData = async (newSet: Set<string>) => {
    try { await AsyncStorage.setItem(VOTED_STORAGE_KEY, JSON.stringify(Array.from(newSet))); } catch (e) {}
  };

  const saveHistory = async (history: VoteHistory[]) => {
    try { await AsyncStorage.setItem(HISTORY_STORAGE_KEY, JSON.stringify(history)); } catch (e) {}
  };

  const { data: voteCountData, refetch: refetchVoteCount } = useReadContracts({
    contracts: [{ address: CONTRACT_ADDRESS, abi: VotingABI, functionName: 'voteCount' }],
    query: { refetchInterval: 10000 },
  });

  const voteCount = voteCountData?.[0]?.result ? Number(voteCountData[0].result) : 0;

  const { data: allVotesData, refetch: refetchAllVotes } = useReadContracts({
    contracts: Array.from({ length: voteCount || 0 }, (_, i) => ({
      address: CONTRACT_ADDRESS,
      abi: VotingABI,
      functionName: 'getVote',
      args: [BigInt(i)],
    })),
    query: { enabled: voteCount > 0, refetchInterval: 12000 },
  });

  const formatTime = (timestamp: bigint | number): string => {
    const date = new Date(Number(timestamp) * 1000);
    return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')} ` +
           `${String(date.getHours()).padStart(2,'0')}:${String(date.getMinutes()).padStart(2,'0')}`;
  };

  const getVoteStatus = (startTs: number, endTs: number): '未開始' | '進行中' | '已結束' => {
    const now = Math.floor(Date.now() / 1000);
    if (now < startTs) return '未開始';
    if (now > endTs) return '已結束';
    return '進行中';
  };

  const getRemainingTime = (startTs: number, endTs: number): string => {
    const now = Math.floor(Date.now() / 1000);
    if (now < startTs) {
      const diff = startTs - now;
      const h = Math.floor(diff / 3600);
      const m = Math.floor((diff % 3600) / 60);
      return `未開始 (${h}小時${m}分後)`;
    }
    if (now > endTs) return '已結束';
    const diff = endTs - now;
    const h = Math.floor(diff / 3600);
    const m = Math.floor((diff % 3600) / 60);
    return `${h}小時${m}分`;
  };

  // Live Timer
  useEffect(() => {
    const timer = setInterval(() => {
      setVotes(prev => prev.map(vote => {
        const startTs = Math.floor(new Date(vote.startTime).getTime() / 1000);
        const endTs = Math.floor(new Date(vote.endTime).getTime() / 1000);
        return {
          ...vote,
          status: getVoteStatus(startTs, endTs),
          remaining: getRemainingTime(startTs, endTs)
        };
      }));
    }, 30000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!allVotesData) return;
    const loadedVotes: Vote[] = allVotesData
      .map((data: any, index: number) => {
        if (!data || data.error || !data.result) return null;
        const [title, description, startTime, endTime, candidates, voteCounts, totalVotes] = data.result;
        const voteMap: Record<number, number> = {};
        if (Array.isArray(voteCounts)) {
          (voteCounts as bigint[]).forEach((count, idx) => voteMap[idx] = Number(count));
        }

        const startTs = Number(startTime);
        const endTs = Number(endTime);

        const localVoted = Array.from(votedSet)
          .filter(key => key.startsWith(`${index}-`))
          .map(key => key.split('-')[1]);

        return {
          id: index,
          title: String(title || ''),
          description: String(description || ''),
          startTime: formatTime(startTime),
          endTime: formatTime(endTime),
          candidates: Array.isArray(candidates) ? candidates.map(String) : [],
          status: getVoteStatus(startTs, endTs),
          votes: voteMap,
          totalVotes: Number(totalVotes || 0),
          remaining: getRemainingTime(startTs, endTs),
          votedAddresses: localVoted,
        };
      })
      .filter(Boolean) as Vote[];

    setVotes(loadedVotes);
  }, [allVotesData, votedSet]);

  const refreshVotes = async () => {
    await refetchVoteCount();
    setTimeout(() => refetchAllVotes(), 2500);
  };

  const withRetry = async (fn: () => Promise<any>, retries = 3) => {
    for (let i = 0; i < retries; i++) {
      try { return await fn(); } catch (e: any) {
        if (i === retries - 1) throw e;
        await new Promise(r => setTimeout(r, 2000));
      }
    }
  };

  const ensureSepolia = async () => {
    try {
      await switchChainAsync({ chainId: 11155111 });
      await new Promise(r => setTimeout(r, 3000));
    } catch {
      Alert.alert('請手動切換到 Sepolia Testnet');
    }
  };

  const addVote = async (newVoteData: any) => {
    if (!address) return Alert.alert('錯誤', '請先連接錢包');
    await ensureSepolia();

    const now = Math.floor(Date.now() / 1000);
    let startTs = Math.floor(new Date(newVoteData.startTime).getTime() / 1000);
    let endTs = Math.floor(new Date(newVoteData.endTime).getTime() / 1000);

    // 只做安全補正，不強制固定時間
    if (startTs <= now + 300) startTs = now + 600;           // 至少10分鐘後開始
    if (endTs <= startTs + 1800) endTs = startTs + 7200;     // 至少2小時後結束

    setIsLoading(true);
    try {
      const hash = await withRetry(() =>
        writeContractAsync({
          address: CONTRACT_ADDRESS,
          abi: VotingABI,
          functionName: 'createVote',
          args: [newVoteData.title, newVoteData.description, BigInt(startTs), BigInt(endTs), newVoteData.candidates],
          gas: 7000000n,
        })
      );
      Alert.alert('✅ 建立成功！', '請下拉刷新列表');
      setTimeout(refreshVotes, 8000);
    } catch (error: any) {
      Alert.alert('建立失敗', error?.shortMessage || error?.message);
    } finally {
      setIsLoading(false);
    }
  };

  const castVote = async (voteId: number, candidateIndex: number, groupMembers: string[] = []) => {
    if (!address) return Alert.alert('錯誤', '請先連接錢包');
    await ensureSepolia();

    const voteKey = `${voteId}-${address}`;
    if (votedSet.has(voteKey)) return Alert.alert('無法投票', '你已投過此投票');

    setIsLoading(true);
    try {
      let proof: any = {};
      if (groupMembers.length > 0) {
        proof = await generateVoteProof(groupMembers, candidateIndex, voteId);
      }

      const hash = await withRetry(() =>
        writeContractAsync({
          address: CONTRACT_ADDRESS,
          abi: VotingABI,
          functionName: 'castVote',
          args: [
            BigInt(voteId),
            BigInt(candidateIndex),
            proof.pi_a || [BigInt(0), BigInt(0)],
            proof.pi_b || [[BigInt(0), BigInt(0)], [BigInt(0), BigInt(0)]],
            proof.pi_c || [BigInt(0), BigInt(0)],
            proof.publicSignals || [BigInt(candidateIndex), BigInt(voteId)]
          ],
          gas: 6000000n,
        })
      );

      const newVotedSet = new Set(votedSet);
      newVotedSet.add(voteKey);
      setVotedSet(newVotedSet);
      await saveVotedData(newVotedSet);

      setVotes(prev => prev.map(v => {
        if (v.id === voteId) {
          return {
            ...v,
            votedAddresses: [...(v.votedAddresses || []), address!],
            votes: { ...v.votes, [candidateIndex]: (v.votes[candidateIndex] || 0) + 1 },
            totalVotes: v.totalVotes + 1
          };
        }
        return v;
      }));

      const currentVoteTitle = votes.find(v => v.id === voteId)?.title || `投票 #${voteId}`;
      const newHistory: VoteHistory = {
        voteId,
        voteTitle: currentVoteTitle,
        candidate: votes.find(v => v.id === voteId)?.candidates[candidateIndex] || '',
        timestamp: new Date().toISOString(),
        address: address || '',
        txHash: hash,
      };

      const updatedHistory = [newHistory, ...voteHistory];
      setVoteHistory(updatedHistory);
      await saveHistory(updatedHistory);

      Alert.alert('✅ 投票成功！', `已投給候選人 ${candidateIndex + 1}`);
      setTimeout(refreshVotes, 3000);
    } catch (error: any) {
      Alert.alert('投票失敗', error?.shortMessage || error?.message);
    } finally {
      setIsLoading(false);
    }
  };

  const deleteVote = (voteId: number) => {
    setVotes(prev => prev.filter(v => v.id !== voteId));
  };

  return (
    <VoteContext.Provider value={{
      votes, addVote, castVote, deleteVote, refreshVotes, voteHistory, isLoading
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