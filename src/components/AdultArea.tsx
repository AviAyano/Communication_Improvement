import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, TextInput, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ConversationGoal } from '../model/types';
import { LIMITS } from '../security/sanitize';
import { theme } from '../theme/colors';
import T from '../ui/T';
import ToyButton from '../ui/ToyButton';
import PrivacyPolicy from './PrivacyPolicy';
import PrivacySettings, { Choices } from './PrivacySettings';

// Adults add conversation goals. Saved on the device only. The first goal is the active one.
export default function AdultArea({
  goals,
  setGoals,
  choices,
  setChoices,
  onWipe,
  onClose,
}: {
  goals: ConversationGoal[];
  setGoals: (g: ConversationGoal[]) => void;
  choices: Choices;
  setChoices: (c: Choices) => void;
  onWipe: () => Promise<void>;
  onClose: () => void;
}) {
  const [policy, setPolicy] = useState(false);
  const [wipeStep, setWipeStep] = useState<'idle' | 'ask' | 'failed'>('idle');
  const [title, setTitle] = useState('');
  const [topic, setTopic] = useState('');
  const [phrase, setPhrase] = useState('');

  const add = () => {
    if (!title.trim() || goals.length >= LIMITS.goals) return;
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

  if (policy) return <PrivacyPolicy onClose={() => setPolicy(false)} />;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={styles.page} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <ToyButton size={48} icon="close" a11y="חזרה לציור" onPress={onClose} />
          <T weight="bold" style={styles.h1}>
            יעדים לשיחה
          </T>
        </View>
        <TextInput
          placeholder="יעד (למשל: לבקש משהו במשפט מלא)"
          value={title}
          onChangeText={setTitle}
          maxLength={LIMITS.text}
          autoComplete="off"
          style={styles.input}
        />
        <TextInput
          placeholder="נושא (למשל: ארוחת בוקר)"
          value={topic}
          onChangeText={setTopic}
          maxLength={LIMITS.text}
          autoComplete="off"
          style={styles.input}
        />
        <TextInput
          placeholder="משפט לתרגול (למשל: אני רוצה מים בבקשה)"
          value={phrase}
          onChangeText={setPhrase}
          maxLength={LIMITS.text}
          autoComplete="off"
          style={styles.input}
        />
        <Pressable onPress={add} style={styles.add}>
          <T style={{ color: 'white', fontSize: 16 }}>הוספת יעד</T>
        </Pressable>
        <View style={{ gap: 8 }}>
          {goals.map((g) => (
            <View key={g.id} style={styles.goal}>
              <T weight="bold" style={styles.goalTitle}>
                {g.title}
              </T>
              {g.topic ? <T style={styles.goalTopic}>נושא: {g.topic}</T> : null}
              {g.examplePhrases[0] ? <T style={styles.goalTopic}>משפט: {g.examplePhrases[0]}</T> : null}
              <Pressable onPress={() => setGoals(goals.filter((x) => x.id !== g.id))} accessibilityLabel="מחיקת יעד">
                <T style={[styles.goalTopic, { color: theme.danger }]}>מחיקה</T>
              </Pressable>
            </View>
          ))}
        </View>
        <T weight="bold" style={[styles.h1, { textAlign: 'right', marginTop: 16 }]}>
          פרטיות והרשאות
        </T>
        <PrivacySettings value={choices} onChange={setChoices} showEcho />
        <Pressable onPress={() => setPolicy(true)} style={styles.plain} accessibilityRole="button">
          <T weight="bold" style={styles.plainText}>
            מדיניות פרטיות
          </T>
        </Pressable>
        {wipeStep === 'ask' ? (
          <View style={styles.goal}>
            <T weight="bold" style={styles.goalTitle}>
              למחוק את כל הדמויות, הציורים והיעדים? אי אפשר לשחזר אותם.
            </T>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10 }}>
              <Pressable
                onPress={() => onWipe().catch(() => setWipeStep('failed'))}
                style={[styles.plain, { flex: 1, backgroundColor: '#FBE4E2' }]}
                accessibilityRole="button"
              >
                <T weight="bold" style={styles.plainText}>
                  כן, למחוק הכול
                </T>
              </Pressable>
              <Pressable onPress={() => setWipeStep('idle')} style={[styles.plain, { flex: 1 }]} accessibilityRole="button">
                <T weight="bold" style={styles.plainText}>
                  ביטול
                </T>
              </Pressable>
            </View>
          </View>
        ) : (
          <Pressable onPress={() => setWipeStep('ask')} style={styles.plain} accessibilityRole="button">
            <T weight="bold" style={[styles.plainText, { color: '#B3453A' }]}>
              מחיקת כל המידע מהמכשיר
            </T>
          </Pressable>
        )}
        {wipeStep === 'failed' ? <T style={styles.goalTopic}>המחיקה לא הושלמה. אפשר לנסות שוב.</T> : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 20, paddingBottom: 40, paddingTop: 16, gap: 12 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontSize: 24, color: theme.text },
  input: {
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
    borderRadius: 12,
    padding: 12,
    fontSize: 16,
    textAlign: 'right',
  },
  add: { backgroundColor: theme.accent, borderRadius: 12, padding: 14, alignItems: 'center' },
  plain: { borderWidth: 2, borderColor: theme.toolbarBorder, borderRadius: 12, padding: 12, alignItems: 'center' },
  plainText: { fontSize: 16, color: theme.text },
  goal: { backgroundColor: theme.toolbar, borderRadius: 12, padding: 12 },
  goalTitle: { fontSize: 16, color: theme.text, textAlign: 'right' },
  goalTopic: { fontSize: 14, color: theme.text, textAlign: 'right' },
});
