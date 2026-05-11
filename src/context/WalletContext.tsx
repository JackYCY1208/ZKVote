// src/context/WalletContext.tsx
import React, { createContext, useContext, useEffect, useState } from 'react';
import { useAppKit } from '@reown/appkit-react-native';
import { useAccount, useDisconnect } from 'wagmi';
import { Alert } from 'react-native';

interface WalletContextType {
  address: string | null;
  isConnected: boolean;
  connectWallet: () => Promise<void>;
  disconnectWallet: () => void;
}

const WalletContext = createContext<WalletContextType | null>(null);

export const WalletProvider = ({ children }: { children: React.ReactNode }) => {
  const { open } = useAppKit();
  const { address, isConnected: wagmiConnected } = useAccount();
  const { disconnect } = useDisconnect();

  const [isConnected, setIsConnected] = useState(false);
  const [currentAddress, setCurrentAddress] = useState<string | null>(null);

  useEffect(() => {
    if (wagmiConnected && address) {
      setIsConnected(true);
      setCurrentAddress(address);
      console.log('✅ MetaMask 連接成功:', address);
    } else {
      setIsConnected(false);
      setCurrentAddress(null);
    }
  }, [wagmiConnected, address]);

  const connectWallet = async () => {
    try {
      console.log('🔄 正在開啟連接視窗...');

      await open({ 
        view: 'Connect' 
      });

    } catch (error: any) {
      console.error('連接錯誤:', error);
      Alert.alert(
        '連接失敗',
        '請按照以下步驟操作：\n\n' +
        '1. 完全關閉 MetaMask App（從最近任務滑掉）\n' +
        '2. 關閉所有 VPN\n' +
        '3. 重啟 Expo（npx expo start -c）\n' +
        '4. 確保手機網路正常',
        [{ text: '確定' }]
      );
    }
  };

  const disconnectWallet = async () => {
    try {
      await disconnect();
      setIsConnected(false);
      setCurrentAddress(null);
      Alert.alert('已斷開連接');
    } catch (error: any) {
      console.error('斷開錯誤:', error);
      Alert.alert('斷開失敗', '請稍後再試');
    }
  };

  return (
    <WalletContext.Provider value={{
      address: currentAddress,
      isConnected,
      connectWallet,
      disconnectWallet,
    }}>
      {children}
    </WalletContext.Provider>
  );
};

export const useWallet = () => {
  const context = useContext(WalletContext);
  if (!context) throw new Error("useWallet must be used within WalletProvider");
  return context;
};