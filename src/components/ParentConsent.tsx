import React, { useState } from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/colors';
import ParentGate from './ParentGate';
import PrivacyPolicy from './PrivacyPolicy';
import PrivacySettings, { Choices } from './PrivacySettings';

// Shown once, before the child uses the app. A parent reads what is kept, chooses
// what to allow, and confirms by answering the adult question.
export default function ParentConsent({ onAccept }: { onAccept: (c: Choices) => void }) {
  const [choices, setChoices] = useState<Choices>({ mic: false, camera: false });
  const [gate, setGate] = useState(false);
  const [policy, setPolicy] = useState(false);

  if (policy) return <PrivacyPolicy onClose={() => setPolicy(false)} />;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.page}>
        <Text style={styles.h1}>להורים: רגע לפני שמתחילים</Text>
        <Text style={styles.p}>
          הציורים, הדמויות והיעדים נשמרים רק במכשיר הזה, מוצפנים. אין פרסומות, אין מעקב ואין חשבון משתמש.
        </Text>
        <Text style={styles.p}>מה לאפשר? אפשר לשנות בכל זמן באזור המבוגרים. גם בלי שניהם אפשר לצייר ולכתוב לדמות.</Text>
        <PrivacySettings value={choices} onChange={setChoices} />
        <Pressable onPress={() => setPolicy(true)} accessibilityRole="button">
          <Text style={styles.link}>מדיניות הפרטיות המלאה</Text>
        </Pressable>
        <Pressable onPress={() => setGate(true)} style={styles.ok} accessibilityRole="button">
          <Text style={styles.okText}>אישור הורה והתחלה</Text>
        </Pressable>
      </ScrollView>
      <ParentGate
        visible={gate}
        onCancel={() => setGate(false)}
        onPass={() => {
          setGate(false);
          onAccept(choices);
        }}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: theme.canvas },
  page: { padding: 24, paddingTop: 48, gap: 16, width: '100%', maxWidth: 620, alignSelf: 'center' },
  h1: { fontSize: 26, fontWeight: '700', color: theme.text, textAlign: 'right' },
  p: { fontSize: 17, color: theme.text, textAlign: 'right', lineHeight: 25 },
  link: { fontSize: 16, color: theme.accent, textAlign: 'right', textDecorationLine: 'underline', paddingVertical: 8 },
  ok: { backgroundColor: theme.accent, borderRadius: 14, padding: 16, alignItems: 'center' },
  okText: { color: 'white', fontSize: 18, fontWeight: '700' },
});
