// src/screens/VoteDetailScreen.tsx
import React, { useEffect, useState } from 'react';
import { View, Text, TouchableOpacity, ScrollView, Alert, StyleSheet, SafeAreaView, ActivityIndicator } from 'react-native';
import { useRoute, useNavigation } from '@react-navigation/native';
import { useWallet } from '../context/WalletContext';
import { useVotes } from '../context/VoteContext';
import { useZK } from '../context/ZKContext';

export default function VoteDetailScreen() {
  const route = useRoute();
  const navigation = useNavigation();
  const { isConnected, address } = useWallet();
  const { votes, castVote, deleteVote, isLoading } = useVotes();
  const { identity, createIdentity, resetIdentity } = useZK();

  const initialVote = (route.params as any)?.vote;
  const [currentVote, setCurrentVote] = useState(initialVote);
  const [votingIndex, setVotingIndex] = useState<number | null>(null);

  useEffect(() => {
    if (initialVote?.id) {
      const updatedVote = votes.find(v => v.id === initialVote.id);
      if (updatedVote) setCurrentVote(updatedVote);
      else navigation.goBack();
    }
  }, [votes, initialVote, navigation]);

  const vote = currentVote;

  if (!vote) {
    return (
      <View style={styles.container}>
        <Text style={styles.errorText}>找不到投票資訊</Text>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>返回</Text>
        </TouchableOpacity>
      </View>
    );
  }

  const hasVoted = vote.votedAddresses?.includes(address || '') || false;
  const isEnded = vote.status === '已結束';

  const handleVote = async (candidateIndex: number) => {
    if (!isConnected) return Alert.alert('錯誤', '請先連接錢包');
    if (!identity) return Alert.alert('錯誤', '請先建立 Semaphore 匿名身份');
    if (hasVoted || isEnded) return;

    setVotingIndex(candidateIndex);

    try {
      const groupMembers = [
        identity.commitment.toString(),
        "1234567890123456789012345678901234567890",
        "0987654321098765432109876543210987654321",
      ];

      await castVote(vote.id, candidateIndex, groupMembers);
      Alert.alert('🎉 投票成功！', 'zk-SNARK Proof 已驗證');
    } catch (error: any) {
      Alert.alert('投票失敗', error.message || '請稍後再試');
    } finally {
      setVotingIndex(null);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView style={styles.container} contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>{vote.title}</Text>
        <Text style={styles.description}>{vote.description}</Text>
        <Text style={styles.info}>開始: {vote.startTime}　結束: {vote.endTime}</Text>

        {!identity && (
          <TouchableOpacity style={styles.zkBtn} onPress={createIdentity}>
            <Text style={styles.zkBtnText}>🔐 建立 Semaphore 匿名身份</Text>
          </TouchableOpacity>
        )}

        {identity && (
          <View style={styles.identityBox}>
            <Text style={styles.identityInfo}>✅ zk-Proof 匿名身份已就緒</Text>
            <TouchableOpacity style={styles.resetBtn} onPress={resetIdentity}>
              <Text style={styles.resetBtnText}>🔄 清除並重新建立</Text>
            </TouchableOpacity>
          </View>
        )}

        {hasVoted && (
          <View style={styles.votedNotice}>
            <Text style={styles.votedText}>✅ 你已經投過此投票活動</Text>
            <Text style={styles.votedSubText}>此活動只能投票一次</Text>
          </View>
        )}

        {isEnded && (
          <View style={styles.endedNotice}>
            <Text style={styles.endedText}>⛔ 此投票活動已經結束</Text>
          </View>
        )}

        <Text style={styles.sectionTitle}>候選人</Text>

        {vote.candidates.map((candidate: string, index: number) => {
          const voteCount = vote.votes[index] || 0;
          const percentage = vote.totalVotes === 0 ? 0 : Math.round((voteCount / vote.totalVotes) * 100);

          return (
            <TouchableOpacity
              key={index}
              style={[styles.candidateCard, (hasVoted || isEnded || isLoading) && styles.disabledCard]}
              onPress={() => handleVote(index)}
              disabled={hasVoted || isEnded || isLoading}
            >
              <Text style={styles.candidateName}>{candidate}</Text>
              <View style={styles.progressContainer}>
                <View style={[styles.progressBar, { width: `${percentage}%` }]} />
              </View>
              <Text style={styles.voteInfo}>{voteCount} 票 ({percentage}%)</Text>
              {votingIndex === index && <ActivityIndicator color="#3b82f6" style={{ marginTop: 8 }} />}
            </TouchableOpacity>
          );
        })}

        <TouchableOpacity style={styles.deleteBtn} onPress={() => deleteVote(vote.id)}>
          <Text style={styles.deleteBtnText}>🗑️ 刪除此投票活動 (Admin)</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#0f172a' },
  container: { flex: 1 },
  scrollContent: { padding: 20, paddingBottom: 100 },
  errorText: { color: '#ef4444', fontSize: 18, textAlign: 'center', marginTop: 100 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#fff', marginBottom: 8 },
  description: { color: '#cbd5e1', fontSize: 16, marginBottom: 15 },
  info: { color: '#94a3b8', marginBottom: 20 },

  zkBtn: { backgroundColor: '#8b5cf6', padding: 18, borderRadius: 12, alignItems: 'center', marginVertical: 12 },
  zkBtnText: { color: '#fff', fontWeight: '700', fontSize: 17 },

  identityBox: { backgroundColor: '#1e2937', padding: 16, borderRadius: 12, marginVertical: 12, alignItems: 'center' },
  identityInfo: { color: '#22c55e', fontWeight: '600', fontSize: 16 },

  resetBtn: { backgroundColor: '#ef4444', padding: 10, borderRadius: 8, marginTop: 8 },
  resetBtnText: { color: '#fff', fontSize: 14 },

  votedNotice: { 
    backgroundColor: '#166534', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginVertical: 12 
  },
  votedText: { color: '#86efac', fontWeight: '700', fontSize: 16 },
  votedSubText: { color: '#86efac', fontSize: 14, marginTop: 4 },

  endedNotice: { 
    backgroundColor: '#3e1e1e', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginVertical: 12 
  },
  endedText: { color: '#ef4444', fontWeight: '700', fontSize: 16 },

  sectionTitle: { color: '#fff', fontSize: 18, fontWeight: '600', marginVertical: 15 },
  candidateCard: { backgroundColor: '#1e2937', padding: 18, borderRadius: 12, marginBottom: 12 },
  disabledCard: { opacity: 0.6 },
  candidateName: { color: '#fff', fontSize: 18, fontWeight: '600' },
  progressContainer: { height: 8, backgroundColor: '#334155', borderRadius: 4, overflow: 'hidden', marginVertical: 8 },
  progressBar: { height: '100%', backgroundColor: '#3b82f6' },
  voteInfo: { color: '#94a3b8', marginTop: 8 },

  deleteBtn: { backgroundColor: '#ef4444', padding: 16, borderRadius: 12, alignItems: 'center', marginTop: 20 },
  deleteBtnText: { color: '#fff', fontWeight: '600' },

  backBtn: { 
    backgroundColor: '#3b82f6', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginBottom: 10 
  },
  backBtnText: { color: '#fff', fontWeight: '700', fontSize: 16 },
});