// src/screens/VoteListScreen.tsx
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, FlatList, StyleSheet, RefreshControl, ActivityIndicator } from 'react-native';
import { useWallet } from '../context/WalletContext';
import { useVotes } from '../context/VoteContext';
import { useNavigation } from '@react-navigation/native';

export default function VoteListScreen() {
  const { isConnected, address, connectWallet, disconnectWallet } = useWallet();
  const { votes, isLoading, refreshVotes } = useVotes();
  const navigation = useNavigation<any>();

  const [activeTab, setActiveTab] = useState<'all' | 'active' | 'ended'>('all');
  const [refreshing, setRefreshing] = useState(false);

  const filteredVotes = votes.filter(vote => {
    if (activeTab === 'active') return vote.status === '進行中';
    if (activeTab === 'ended') return vote.status === '已結束';
    return true;
  });

  const onRefresh = async () => {
    setRefreshing(true);
    await refreshVotes();
    setRefreshing(false);
  };

  const renderVote = ({ item }: { item: any }) => (
    <TouchableOpacity 
      style={styles.card}
      onPress={() => navigation.navigate('VoteDetail', { vote: item })}
    >
      <Text style={styles.title}>{item.title}</Text>
      <Text style={styles.description}>{item.description}</Text>
      
      <Text style={styles.time}>
        開始：{item.startTime}　｜　結束：{item.endTime}
      </Text>

      {item.remaining && (
        <Text style={styles.remaining}>
          ⏳ {item.remaining}
        </Text>
      )}

      <Text style={[styles.status, 
        item.status === "進行中" ? styles.active : styles.ended]}>
        {item.status}
      </Text>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <View style={styles.headerRow}>
        <Text style={styles.header}>投票活動</Text>
        
        <TouchableOpacity 
          style={styles.historyBtn}
          onPress={() => navigation.navigate('MyVotes')}
        >
          <Text style={styles.historyBtnText}>我的紀錄</Text>
        </TouchableOpacity>
      </View>

      {/* 錢包連接區域 */}
      {!isConnected ? (
        <TouchableOpacity style={styles.connectBtn} onPress={connectWallet}>
          <Text style={styles.connectBtnText}>🔗 連接錢包</Text>
        </TouchableOpacity>
      ) : (
        <View style={styles.connectedBox}>
          <Text style={styles.connectedText}>✅ 已連接</Text>
          <Text style={styles.addressText}>
            {address ? `${address.slice(0,6)}...${address.slice(-4)}` : '未知地址'}
          </Text>
          <TouchableOpacity style={styles.disconnectBtn} onPress={disconnectWallet}>
            <Text style={styles.disconnectText}>斷開連接</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Tab */}
      <View style={styles.tabContainer}>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'all' && styles.activeTab]}
          onPress={() => setActiveTab('all')}
        >
          <Text style={[styles.tabText, activeTab === 'all' && styles.activeTabText]}>全部</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'active' && styles.activeTab]}
          onPress={() => setActiveTab('active')}
        >
          <Text style={[styles.tabText, activeTab === 'active' && styles.activeTabText]}>進行中</Text>
        </TouchableOpacity>
        <TouchableOpacity 
          style={[styles.tab, activeTab === 'ended' && styles.activeTab]}
          onPress={() => setActiveTab('ended')}
        >
          <Text style={[styles.tabText, activeTab === 'ended' && styles.activeTabText]}>已結束</Text>
        </TouchableOpacity>
      </View>

      {isLoading && (
        <ActivityIndicator size="large" color="#3b82f6" style={{ marginVertical: 20 }} />
      )}

      <FlatList
        data={filteredVotes}
        renderItem={renderVote}
        keyExtractor={item => item.id.toString()}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl 
            refreshing={refreshing} 
            onRefresh={onRefresh} 
            colors={['#3b82f6']} 
          />
        }
        ListEmptyComponent={
          <Text style={styles.emptyText}>
            {isLoading 
              ? '正在從鏈上讀取投票資料...' 
              : '目前沒有投票活動\n\n建立第一個投票試試看！'}
          </Text>
        }
      />

      <TouchableOpacity 
        style={styles.createBtn}
        onPress={() => navigation.navigate('CreateVote')}
      >
        <Text style={styles.createBtnText}>+ 建立新投票活動</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a', padding: 15 },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  header: { fontSize: 26, fontWeight: 'bold', color: '#fff' },
  historyBtn: {
    backgroundColor: '#475569',
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
  },
  historyBtnText: { color: '#fff', fontSize: 14, fontWeight: '600' },

  connectedBox: {
    backgroundColor: '#1e2937',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: 'center',
  },
  connectedText: { color: '#22c55e', fontWeight: '700', marginBottom: 4 },
  addressText: { color: '#94a3b8', fontSize: 15 },

  disconnectBtn: {
    marginTop: 8,
    paddingHorizontal: 20,
    paddingVertical: 8,
    backgroundColor: '#ef4444',
    borderRadius: 20,
  },
  disconnectText: { color: '#fff', fontWeight: '600' },

  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#1e2937',
    borderRadius: 12,
    padding: 4,
    marginBottom: 15,
  },
  tab: { flex: 1, paddingVertical: 12, alignItems: 'center', borderRadius: 10 },
  activeTab: { backgroundColor: '#3b82f6' },
  tabText: { color: '#94a3b8', fontWeight: '600' },
  activeTabText: { color: '#fff' },

  list: { paddingBottom: 100 },
  card: {
    backgroundColor: '#1e2937',
    padding: 18,
    borderRadius: 12,
    marginBottom: 12,
  },
  title: { fontSize: 20, fontWeight: 'bold', color: '#fff' },
  description: { color: '#cbd5e1', marginVertical: 8 },
  time: { color: '#94a3b8', fontSize: 14, marginTop: 6 },
  remaining: { 
    color: '#22c55e', 
    fontSize: 15, 
    fontWeight: '600', 
    marginTop: 8 
  },
  status: { 
    alignSelf: 'flex-start', 
    paddingHorizontal: 12, 
    paddingVertical: 4, 
    borderRadius: 20, 
    fontSize: 14, 
    fontWeight: '600',
    marginTop: 10 
  },
  active: { backgroundColor: '#22c55e', color: '#000' },
  ended: { backgroundColor: '#64748b', color: '#fff' },

  createBtn: {
    backgroundColor: '#3b82f6',
    padding: 18,
    borderRadius: 12,
    position: 'absolute',
    bottom: 20,
    left: 15,
    right: 15,
    alignItems: 'center',
  },
  createBtnText: { color: '#fff', fontSize: 18, fontWeight: '700' },
  connectBtn: {
    backgroundColor: '#eab308',
    padding: 15,
    borderRadius: 12,
    marginBottom: 15,
    alignItems: 'center',
  },
  connectBtnText: { color: '#000', fontWeight: '700', fontSize: 16 },
  emptyText: {
    color: '#94a3b8',
    textAlign: 'center',
    marginTop: 100,
    fontSize: 16,
  },
});