// src/screens/MyVotesScreen.tsx
import React from 'react';
import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking, Alert } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useVotes } from '../context/VoteContext';
import { useWallet } from '../context/WalletContext';

const SEPOLIA_EXPLORER = 'https://sepolia.etherscan.io';

export default function MyVotesScreen() {
  const navigation = useNavigation();
  const { voteHistory } = useVotes();
  const { address, isConnected } = useWallet();

  // 只顯示當前連接錢包的投票紀錄
  const myVoteHistory = voteHistory.filter(record => 
    record.address?.toLowerCase() === (address || '').toLowerCase()
  );

  const openEtherscan = (txHash: string) => {
    if (!txHash) return Alert.alert('錯誤', '交易哈希無效');
    const url = `${SEPOLIA_EXPLORER}/tx/${txHash}`;
    Linking.openURL(url).catch(() => 
      Alert.alert('開啟失敗', '無法開啟瀏覽器，請檢查網路')
    );
  };

  if (!isConnected || !address) {
    return (
      <View style={styles.container}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Text style={styles.backButtonText}>← 返回</Text>
        </TouchableOpacity>

        <Text style={styles.header}>我的投票紀錄</Text>
        
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>🔗 請先連接錢包</Text>
          <Text style={styles.subText}>連接錢包後才能查看您的投票紀錄</Text>
        </View>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
        <Text style={styles.backButtonText}>← 返回</Text>
      </TouchableOpacity>

      <Text style={styles.header}>我的投票紀錄</Text>
      
      <Text style={styles.address}>
        當前地址：{address.slice(0, 6)}...{address.slice(-4)}
      </Text>

      {myVoteHistory.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyText}>你還沒有投過任何票</Text>
        </View>
      ) : (
        myVoteHistory.map((record, index) => (
          <View key={index} style={styles.recordCard}>
            <Text style={styles.voteTitle}>{record.voteTitle}</Text>
            <Text style={styles.candidate}>投給：{record.candidate}</Text>
            <Text style={styles.time}>
              {new Date(record.timestamp).toLocaleString('zh-TW')}
            </Text>

            <TouchableOpacity style={styles.txContainer} onPress={() => openEtherscan(record.txHash)}>
              <Text style={styles.txLabel}>交易哈希：</Text>
              <Text style={styles.txHash}>
                {record.txHash.slice(0, 10)}...{record.txHash.slice(-8)}
              </Text>
            </TouchableOpacity>

            <Text style={styles.addressSmall}>
              地址：{record.address.slice(0, 6)}...{record.address.slice(-4)}
            </Text>
          </View>
        ))
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 20 },
  backButton: { alignSelf: 'flex-start', marginBottom: 20, padding: 8 },
  backButtonText: { color: '#60a5fa', fontSize: 18, fontWeight: '600' },
  header: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginBottom: 20 },
  address: { color: '#94a3b8', marginBottom: 25, fontSize: 15 },
  
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 120,
  },
  emptyText: { 
    color: '#94a3b8', 
    fontSize: 18, 
    textAlign: 'center',
    marginBottom: 8 
  },
  subText: {
    color: '#64748b',
    fontSize: 16,
    textAlign: 'center'
  },

  recordCard: {
    backgroundColor: '#1e2937',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  voteTitle: { fontSize: 18, fontWeight: '600', color: '#fff', marginBottom: 8 },
  candidate: { color: '#22c55e', fontSize: 16, marginBottom: 6 },
  time: { color: '#94a3b8', fontSize: 14, marginBottom: 10 },
  txContainer: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginVertical: 8,
    backgroundColor: '#334155',
    padding: 10,
    borderRadius: 8,
  },
  txLabel: { color: '#64748b', fontSize: 14, marginRight: 8 },
  txHash: { 
    color: '#3b82f6', 
    fontSize: 14, 
    textDecorationLine: 'underline',
    fontFamily: 'monospace'
  },
  addressSmall: { color: '#64748b', fontSize: 13, marginTop: 4 },
});