import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/colors';
import T from '../ui/T';
import { Mascot } from '../ui/Icon';
import ToyButton from '../ui/ToyButton';
import ParentGate from './ParentGate';
import PrivacyPolicy from './PrivacyPolicy';
import PrivacySettings, { Choices } from './PrivacySettings';

// Shown once, before the child uses the app. A parent reads what is kept, chooses
// what to allow, and confirms by answering the adult question.
export default function ParentConsent({ onAccept }: { onAccept: (c: Choices) => void }) {
  const [choices, setChoices] = useState<Choices>({ mic: false, camera: false, echo: true });
  const [gate, setGate] = useState(false);
  const [policy, setPolicy] = useState(false);

  if (policy) return <PrivacyPolicy onClose={() => setPolicy(false)} />;

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={{ alignItems: 'center' }}>
          <Mascot size={130} />
        </View>
        <T weight="bold" style={styles.h1}>
          להורים: רגע לפני שמתחילים
        </T>
        <T style={styles.p}>הציורים, הדמויות והיעדים נשמרים רק במכשיר הזה, מוצפנים. אין פרסומות, אין מעקב ואין חשבון משתמש.</T>
        <T style={styles.p}>מה לאפשר? אפשר לשנות בכל זמן באזור המבוגרים. גם בלי שניהם אפשר לצייר ולכתוב לדמות.</T>
        <PrivacySettings value={choices} onChange={setChoices} />
        <Pressable onPress={() => setPolicy(true)} accessibilityRole="button">
          <T style={styles.link}>מדיניות הפרטיות המלאה</T>
        </Pressable>
        <ToyButton
          row
          face="leaf"
          icon="check"
          label="אישור הורה והתחלה"
          onPress={() => setGate(true)}
          style={{ alignItems: 'stretch' }}
        />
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
  page: { padding: 24, paddingTop: 16, gap: 16, width: '100%', maxWidth: 620, alignSelf: 'center' },
  h1: { fontSize: 26, color: theme.text, textAlign: 'right' },
  p: { fontSize: 17, color: theme.text, textAlign: 'right', lineHeight: 25 },
  link: { fontSize: 16, color: theme.accent, textAlign: 'right', textDecorationLine: 'underline', paddingVertical: 8 },
});
