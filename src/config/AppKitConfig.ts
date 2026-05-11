import "@walletconnect/react-native-compat";

import { createAppKit } from '@reown/appkit-react-native';
import { WagmiAdapter } from '@reown/appkit-wagmi-react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { sepolia } from 'viem/chains';

const sepoliaCustom = {
  ...sepolia,
  id: 11155111,
  name: 'Sepolia ETH',
  nativeCurrency: {
    name: 'Sepolia ETH',
    symbol: 'ETH',
    decimals: 18,
  },
  rpcUrls: {
    default: {
      http: [
        'https://ethereum-sepolia-rpc.publicnode.com',
        'https://sepolia.gateway.tenderly.co',
        'https://sepolia.drpc.org',
      ],
    },
    public: {
      http: ['https://ethereum-sepolia-rpc.publicnode.com'],
    },
  },
};

const storage = {
  getItem: async (key: string) => {
    const value = await AsyncStorage.getItem(key);
    return value ? JSON.parse(value) : undefined;
  },
  setItem: async (key: string, value: any) => {
    await AsyncStorage.setItem(key, JSON.stringify(value));
  },
  removeItem: async (key: string) => {
    await AsyncStorage.removeItem(key);
  },
  getKeys: async () => await AsyncStorage.getAllKeys() as string[],
  getEntries: async () => {
    const keys = await AsyncStorage.getAllKeys();
    return await Promise.all(
      keys.map(async (key) => {
        const value = await AsyncStorage.getItem(key);
        return [key, value ? JSON.parse(value) : null];
      })
    ) as [string, any][];
  },
};

export const projectId = 'c695a81668bc242b438ee0b22fd02d44';

const wagmiAdapter = new WagmiAdapter({
  networks: [sepoliaCustom],
  projectId,
});

export const appKit = createAppKit({
  adapters: [wagmiAdapter],
  projectId,
  networks: [sepoliaCustom],
  defaultNetwork: sepoliaCustom,
  metadata: {
    name: 'Voting DApp',
    description: '去中心化投票應用程式',
    url: 'https://votingapp.example.com',
    icons: ['https://your-voting-app.com/icon.png'],
    redirect: {
      native: 'votingapp://',
      linkMode: true,
    },
  },
  storage,
  features: {
    socials: [],
  },
});

export { wagmiAdapter };