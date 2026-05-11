// src/screens/CreateVoteScreen.tsx
import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, ScrollView, Alert, StyleSheet, KeyboardAvoidingView, Platform } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { useWallet } from '../context/WalletContext';
import { useVotes } from '../context/VoteContext';

export default function CreateVoteScreen() {
  const navigation = useNavigation();
  const { isConnected } = useWallet();
  const { addVote, isLoading } = useVotes();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [startTime, setStartTime] = useState('');
  const [endTime, setEndTime] = useState('');
  const [candidates, setCandidates] = useState(['Candidate 1', 'Candidate 2']);

  // Set default times: Start = Now + 10 minutes, End = Now + 24 hours
  useEffect(() => {
    const now = new Date();

    const start = new Date(now.getTime() + 10 * 60 * 1000);   // Now + 10 minutes
    const end = new Date(now.getTime() + 24 * 60 * 60 * 1000); // Now + 24 hours

    const formatDateTime = (date: Date): string => {
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')} ` +
             `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
    };

    setStartTime(formatDateTime(start));
    setEndTime(formatDateTime(end));

    console.log('🕒 Default Start Time (Now + 10min):', formatDateTime(start));
    console.log('🕒 Default End Time (Now + 24h):', formatDateTime(end));
  }, []);

  const addCandidate = () => {
    if (candidates.length < 8) {
      setCandidates([...candidates, '']);
    }
  };

  const removeCandidate = (index: number) => {
    if (candidates.length > 2) {
      setCandidates(candidates.filter((_, i) => i !== index));
    }
  };

  const updateCandidate = (index: number, value: string) => {
    const newCandidates = [...candidates];
    newCandidates[index] = value;
    setCandidates(newCandidates);
  };

  const handleCreateVote = async () => {
    if (!isConnected) {
      return Alert.alert('錯誤', '請先連接錢包');
    }

    if (!title.trim() || !description.trim()) {
      return Alert.alert('錯誤', '請填寫投票名稱和描述');
    }

    if (candidates.some(c => !c.trim())) {
      return Alert.alert('錯誤', '所有候選人名稱不能為空');
    }

    const newVoteData = {
      title: title.trim(),
      description: description.trim(),
      startTime,
      endTime,
      candidates: candidates.map(c => c.trim()),
    };

    await addVote(newVoteData);

    // Reset form after successful creation
    setTitle('');
    setDescription('');
    setCandidates(['Candidate 1', 'Candidate 2']);

    navigation.goBack();
  };

  return (
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.container}
    >
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.title}>建立新投票活動</Text>

        <Text style={styles.label}>投票名稱</Text>
        <TextInput 
          style={styles.input} 
          placeholder="例如：2026 年總統選舉" 
          value={title} 
          onChangeText={setTitle} 
        />

        <Text style={styles.label}>投票描述</Text>
        <TextInput 
          style={[styles.input, styles.textArea]} 
          placeholder="請輸入投票詳細描述..." 
          value={description} 
          onChangeText={setDescription} 
          multiline 
        />

        <Text style={styles.label}>開始時間 (預設為現在 + 10 分鐘)</Text>
        <TextInput 
          style={styles.input} 
          value={startTime} 
          onChangeText={setStartTime} 
          placeholder="YYYY-MM-DD HH:mm"
        />

        <Text style={styles.label}>結束時間 (預設為現在 + 24 小時)</Text>
        <TextInput 
          style={styles.input} 
          value={endTime} 
          onChangeText={setEndTime} 
          placeholder="YYYY-MM-DD HH:mm"
        />

        <Text style={styles.label}>候選人（至少 2 位，最多 8 位）</Text>
        {candidates.map((candidate, index) => (
          <View key={index} style={styles.candidateRow}>
            <TextInput
              style={styles.candidateInput}
              placeholder={`候選人 ${index + 1}`}
              value={candidate}
              onChangeText={(text) => updateCandidate(index, text)}
            />
            {candidates.length > 2 && (
              <TouchableOpacity style={styles.removeBtn} onPress={() => removeCandidate(index)}>
                <Text style={styles.removeText}>刪除</Text>
              </TouchableOpacity>
            )}
          </View>
        ))}

        <TouchableOpacity style={styles.addBtn} onPress={addCandidate}>
          <Text style={styles.addBtnText}>+ 新增候選人</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.createBtn, isLoading && { opacity: 0.7 }]} 
          onPress={handleCreateVote}
          disabled={isLoading}
        >
          <Text style={styles.createBtnText}>
            {isLoading ? '正在送出交易...' : '建立投票活動'}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f172a' },
  scrollContent: { padding: 20, paddingBottom: 100 },
  title: { fontSize: 24, fontWeight: 'bold', color: '#fff', marginBottom: 25 },
  label: { color: '#cbd5e1', fontSize: 16, marginTop: 15, marginBottom: 8 },
  input: { 
    backgroundColor: '#1e2937', 
    color: '#fff', 
    padding: 16, 
    borderRadius: 12, 
    fontSize: 16, 
    marginBottom: 10 
  },
  textArea: { height: 100, textAlignVertical: 'top' },
  candidateRow: { 
    flexDirection: 'row', 
    alignItems: 'center', 
    marginBottom: 12 
  },
  candidateInput: { 
    flex: 1, 
    backgroundColor: '#1e2937', 
    color: '#fff', 
    padding: 16, 
    borderRadius: 12, 
    fontSize: 16 
  },
  removeBtn: { 
    backgroundColor: '#ef4444', 
    paddingHorizontal: 16, 
    paddingVertical: 12, 
    borderRadius: 8, 
    marginLeft: 10 
  },
  removeText: { color: '#fff', fontWeight: '600' },
  addBtn: { 
    backgroundColor: '#475569', 
    padding: 16, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginVertical: 15 
  },
  addBtnText: { color: '#fff', fontWeight: '600', fontSize: 16 },
  createBtn: { 
    backgroundColor: '#3b82f6', 
    padding: 18, 
    borderRadius: 12, 
    alignItems: 'center', 
    marginTop: 20 
  },
  createBtnText: { 
    color: '#fff', 
    fontSize: 18, 
    fontWeight: '700' 
  },
});