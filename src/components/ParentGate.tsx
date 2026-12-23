import React, { useEffect, useState } from 'react';
import { Modal, Pressable, StyleSheet, TextInput, View } from 'react-native';
import { theme } from '../theme/colors';
import T from '../ui/T';

// Adult area gate, in the spirit of Apple Kids Category / Google Families rules:
// an arithmetic question beyond the multiplication table that older children (up to 12)
// know by heart. Written in words, and closed for a minute after three wrong answers.

const TEENS = ['שלוש עשרה', 'ארבע עשרה', 'חמש עשרה', 'שש עשרה', 'שבע עשרה', 'שמונה עשרה', 'תשע עשרה']; // 13-19
const DIGITS = ['שש', 'שבע', 'שמונה', 'תשע']; // 6-9
const MAX_TRIES = 3;
const LOCK_MS = 60_000;

// kept outside the component, so closing and reopening the gate does not reset it
let wrong = 0;
let lockedUntil = 0;

const newQuestion = () => ({
  a: Math.floor(Math.random() * TEENS.length),
  b: Math.floor(Math.random() * DIGITS.length),
});

export default function ParentGate({
  visible,
  onPass,
  onCancel,
}: {
  visible: boolean;
  onPass: () => void;
  onCancel: () => void;
}) {
  const [answer, setAnswer] = useState('');
  const [q, setQ] = useState(newQuestion);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!visible) return;
    setAnswer('');
    setMessage('');
    setQ(newQuestion());
  }, [visible]);

  const check = () => {
    const now = Date.now();
    if (now < lockedUntil) {
      setMessage('יותר מדי ניסיונות. אפשר לנסות שוב בעוד דקה.');
      return;
    }
    const right = answer.trim() !== '' && Number(answer) === (q.a + 13) * (q.b + 6);
    setAnswer('');
    if (right) {
      wrong = 0;
      onPass();
      return;
    }
    wrong++;
    setQ(newQuestion());
    if (wrong >= MAX_TRIES) {
      wrong = 0;
      lockedUntil = now + LOCK_MS;
      setMessage('יותר מדי ניסיונות. אפשר לנסות שוב בעוד דקה.');
    } else {
      setMessage('התשובה לא נכונה. הנה שאלה חדשה.');
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <T weight="bold" style={styles.title}>
            אזור מבוגרים
          </T>
          <T style={styles.q}>
            כמה זה {TEENS[q.a]} כפול {DIGITS[q.b]}?
          </T>
          <TextInput
            value={answer}
            onChangeText={setAnswer}
            keyboardType="number-pad"
            style={styles.input}
            maxLength={3}
            autoFocus
            returnKeyType="done"
            onSubmitEditing={check}
            accessibilityLabel="תשובה"
          />
          {message ? <T style={styles.message}>{message}</T> : null}
          <View style={styles.row}>
            <Pressable onPress={onCancel} style={[styles.btn, styles.cancel]}>
              <T weight="bold" style={styles.btnText}>
                ביטול
              </T>
            </Pressable>
            <Pressable onPress={check} style={styles.btn}>
              <T weight="bold" style={[styles.btnText, { color: 'white' }]}>
                אישור
              </T>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  // near the top, so the keyboard never covers the buttons
  backdrop: { flex: 1, backgroundColor: '#0006', alignItems: 'center', paddingTop: '20%' },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 24, width: 320, gap: 14 },
  title: { fontSize: 22, color: theme.text, textAlign: 'right' },
  q: { fontSize: 18, color: theme.text, textAlign: 'right' },
  input: {
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
    borderRadius: 12,
    fontSize: 22,
    padding: 10,
    textAlign: 'center',
  },
  message: { fontSize: 15, color: theme.text, textAlign: 'right' },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  btn: { backgroundColor: theme.accent, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  cancel: { backgroundColor: theme.toolbar },
  btnText: { fontSize: 16, color: theme.text },
});
