// App.tsx
import "@walletconnect/react-native-compat";   // ← 這一行一定要放在檔案最頂端！！！

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

import { WagmiProvider } from 'wagmi';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AppKitProvider } from '@reown/appkit-react-native';
import { AppKit } from '@reown/appkit-react-native';

import { appKit, wagmiAdapter } from './src/config/AppKitConfig';

import { WalletProvider } from './src/context/WalletContext';
import { VoteProvider } from './src/context/VoteContext';
import { ZKProvider } from './src/context/ZKContext';   // ← 新增這一行

import * as LocalAuthentication from 'expo-local-authentication';
import { View, Text, ActivityIndicator, StyleSheet } from 'react-native';

import VoteListScreen from './src/screens/VoteListScreen';
import CreateVoteScreen from './src/screens/CreateVoteScreen';
import VoteDetailScreen from './src/screens/VoteDetailScreen';
import MyVotesScreen from './src/screens/MyVotesScreen';

const Stack = createNativeStackNavigator();
const queryClient = new QueryClient();

export default function App() {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [loading, setLoading] = useState<boolean>(true);

  useEffect(() => {
    const authenticate = async () => {
      try {
        const compatible = await LocalAuthentication.hasHardwareAsync();
        if (!compatible) {
          setIsAuthenticated(true);
          setLoading(false);
          return;
        }
        const result = await LocalAuthentication.authenticateAsync({
          promptMessage: '請使用指紋或臉部驗證進入投票 App',
        });
        setIsAuthenticated(result.success);
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    authenticate();
  }, []);

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color="#3b82f6" />
        <Text style={styles.loadingText}>指紋驗證中...</Text>
      </View>
    );
  }

  if (!isAuthenticated) return null;

  return (
    <SafeAreaProvider>
      <AppKitProvider instance={appKit}>
        <WagmiProvider config={wagmiAdapter.wagmiConfig}>
          <QueryClientProvider client={queryClient}>
            <WalletProvider>
              <ZKProvider>                    {/* ← 新增這一層 Provider */}
                <VoteProvider>
                  <NavigationContainer>
                    <Stack.Navigator screenOptions={{ headerShown: false }}>
                      <Stack.Screen name="VoteList" component={VoteListScreen} />
                      <Stack.Screen name="CreateVote" component={CreateVoteScreen} />
                      <Stack.Screen name="VoteDetail" component={VoteDetailScreen} />
                      <Stack.Screen name="MyVotes" component={MyVotesScreen} />
                    </Stack.Navigator>
                  </NavigationContainer>

                  <View style={styles.appKitWrapper}>
                    <AppKit />
                  </View>
                </VoteProvider>
              </ZKProvider>                   {/* ← 新增結束 */}
            </WalletProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </AppKitProvider>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  loadingContainer: { 
    flex: 1, 
    backgroundColor: '#0f172a', 
    justifyContent: 'center', 
    alignItems: 'center' 
  },
  loadingText: { 
    color: '#fff', 
    marginTop: 20, 
    fontSize: 16 
  },
  appKitWrapper: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    zIndex: 999,
    pointerEvents: 'box-none',
  },
});