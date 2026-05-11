// src/context/ZKContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Identity } from '@semaphore-protocol/identity';
import { Alert } from 'react-native';

interface ZKContextType {
  identity: Identity | null;
  commitment: string | null;
  createIdentity: () => Promise<void>;
  resetIdentity: () => Promise<void>;     // 新增：清除身份
  generateVoteProof: (groupMembers: string[], candidateIndex: number, voteId: number) => Promise<any>;
}

const ZKContext = createContext<ZKContextType | null>(null);
const IDENTITY_STORAGE_KEY = '@semaphore_identity';

export const ZKProvider = ({ children }: { children: React.ReactNode }) => {
  const [identity, setIdentity] = useState<Identity | null>(null);
  const [commitment, setCommitment] = useState<string | null>(null);

  useEffect(() => {
    loadIdentity();
  }, []);

  const loadIdentity = async () => {
    try {
      const saved = await AsyncStorage.getItem(IDENTITY_STORAGE_KEY);
      if (saved) {
        const id = new Identity(saved);
        setIdentity(id);
        setCommitment(id.commitment.toString());
      }
    } catch (e) {
      console.log('載入 Identity 失敗', e);
    }
  };

  const createIdentity = async () => {
    try {
      const newIdentity = new Identity();
      await AsyncStorage.setItem(IDENTITY_STORAGE_KEY, newIdentity.toString());
      setIdentity(newIdentity);
      setCommitment(newIdentity.commitment.toString());
      Alert.alert('✅ 成功', 'Semaphore 匿名身份已建立！');
    } catch (error) {
      Alert.alert('建立失敗', '請稍後再試');
    }
  };

  const resetIdentity = async () => {
    try {
      await AsyncStorage.removeItem(IDENTITY_STORAGE_KEY);
      setIdentity(null);
      setCommitment(null);
      Alert.alert('已清除', '你可以重新建立匿名身份');
    } catch (e) {
      Alert.alert('清除失敗');
    }
  };

  const generateVoteProof = async (
    groupMembers: string[],
    candidateIndex: number,
    voteId: number
  ): Promise<any> => {
    if (!identity) throw new Error('請先建立 Semaphore 身份');

    try {
      console.log(`🧪 【模擬 zk-Proof】群組人數: ${groupMembers.length}`);
      await new Promise(resolve => setTimeout(resolve, 800));

      const mockProof = {
        pi_a: ["1", "2"],
        pi_b: [["3", "4"], ["5", "6"]],
        pi_c: ["7", "8"],
        publicSignals: [BigInt(candidateIndex), BigInt(voteId)]
      };

      console.log('✅ 模擬 zk-Proof 產生成功');
      return mockProof;
    } catch (error: any) {
      console.error(error);
      throw error;
    }
  };

  return (
    <ZKContext.Provider value={{ 
      identity, 
      commitment, 
      createIdentity, 
      resetIdentity, 
      generateVoteProof 
    }}>
      {children}
    </ZKContext.Provider>
  );
};

export const useZK = () => {
  const context = useContext(ZKContext);
  if (!context) throw new Error("useZK must be used within ZKProvider");
  return context;
};