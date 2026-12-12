import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ConversationGoal } from '../model/types';
import { theme } from '../theme/colors';

// Adults add conversation goals. Saved on the device only. The first goal is the active one.
export default function AdultArea({
  goals,
  setGoals,
  onClose,
}: {
  goals: ConversationGoal[];
  setGoals: (g: ConversationGoal[]) => void;
  onClose: () => void;
}) {
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [phrase, setPhrase] = useState('');

  const add = () => {
    if (!title.trim()) return;
    setGoals([
      ...goals,
      {
        id: String(Date.now()),
        childId: 'local',
        createdBy: 'parent',
        title: title.trim(),
        topic: topic.trim() || undefined,
        targetSkill: 'custom',
        examplePhrases: phrase.trim() ? [phrase.trim()] : [],
        difficulty: 1,
        active: true,
        createdAt: new Date().toISOString(),
      },
    ]);
    setTitle('');
    setTopic('');
    setPhrase('');
  };

  return (
    <View style={styles.page}>
      <View style={styles.header}>
        <Pressable onPress={onClose} style={styles.close} accessibilityLabel="חזרה לציור">
          <Text style={{ fontSize: 18 }}>✕</Text>
        </Pressable>
        <Text style={styles.h1}>יעדים לשיחה</Text>
      </View>
      <TextInput placeholder="יעד (למשל: לבקש משהו במשפט מלא)" value={title} onChangeText={setTitle} style={styles.input} />
      <TextInput placeholder="נושא (למשל: ארוחת בוקר)" value={topic} onChangeText={setTopic} style={styles.input} />
      <TextInput placeholder="משפט לתרגול (למשל: אני רוצה מים בבקשה)" value={phrase} onChangeText={setPhrase} style={styles.input} />
      <Pressable onPress={add} style={styles.add}>
        <Text style={{ color: 'white', fontSize: 16, fontWeight: '600' }}>הוספת יעד</Text>
      </Pressable>
      <ScrollView contentContainerStyle={{ gap: 8 }}>
        {goals.map((g) => (
          <View key={g.id} style={styles.goal}>
            <Text style={styles.goalTitle}>{g.title}</Text>
            {g.topic ? <Text style={styles.goalTopic}>נושא: {g.topic}</Text> : null}
            {g.examplePhrases[0] ? <Text style={styles.goalTopic}>משפט: {g.examplePhrases[0]}</Text> : null}
            <Pressable onPress={() => setGoals(goals.filter((x) => x.id !== g.id))} accessibilityLabel="מחיקת יעד">
              <Text style={[styles.goalTopic, { color: theme.danger }]}>מחיקה</Text>
            </Pressable>
          </View>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: 'white', padding: 20, paddingTop: 56, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontSize: 24, fontWeight: '700', color: theme.text },
  close: { padding: 10 },
  input: {
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    textAlign: 'right',
  },
  add: { backgroundColor: theme.accent, borderRadius: 12, padding: 14, alignItems: 'center' },
  goal: { backgroundColor: theme.toolbar, borderRadius: 12, padding: 12 },
  goalTitle: { fontSize: 16, color: theme.text, textAlign: 'right', fontWeight: '600' },
  goalTopic: { fontSize: 14, color: theme.text, textAlign: 'right' },
});
