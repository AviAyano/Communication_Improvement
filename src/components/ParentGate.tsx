import React, { useMemo, useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { theme } from '../theme/colors';

// Adult area gate, in the spirit of Apple Kids Category / Google Families rules:
// reached by a long press, then an arithmetic question a young child can't solve.

const WORDS = ['אפס', 'אחת', 'שתיים', 'שלוש', 'ארבע', 'חמש', 'שש', 'שבע', 'שמונה', 'תשע'];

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
  const q = useMemo(() => {
    const a = 3 + Math.floor(Math.random() * 7);
    const b = 3 + Math.floor(Math.random() * 7);
    return { a, b };
  }, [visible]);

  const check = () => {
    if (Number(answer) === q.a * q.b) {
      setAnswer('');
      onPass();
    } else {
      setAnswer('');
      onCancel();
    }
  };

  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onCancel}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.title}>אזור מבוגרים</Text>
          <Text style={styles.q}>
            כמה זה {WORDS[q.a]} כפול {WORDS[q.b]}?
          </Text>
          <TextInput
            value={answer}
            onChangeText={setAnswer}
            keyboardType="number-pad"
            style={styles.input}
            maxLength={3}
            accessibilityLabel="תשובה"
          />
          <View style={styles.row}>
            <Pressable onPress={onCancel} style={[styles.btn, styles.cancel]}>
              <Text style={styles.btnText}>ביטול</Text>
            </Pressable>
            <Pressable onPress={check} style={styles.btn}>
              <Text style={[styles.btnText, { color: 'white' }]}>אישור</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0006', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: 'white', borderRadius: 20, padding: 24, width: 320, gap: 14 },
  title: { fontSize: 22, fontWeight: '700', color: theme.text, textAlign: 'right' },
  q: { fontSize: 18, color: theme.text, textAlign: 'right' },
  input: {
    borderWidth: 2,
    borderColor: theme.toolbarBorder,
    borderRadius: 12,
    fontSize: 22,
    padding: 10,
    textAlign: 'center',
  },
  row: { flexDirection: 'row', gap: 10, justifyContent: 'flex-end' },
  btn: { backgroundColor: theme.accent, paddingVertical: 12, paddingHorizontal: 20, borderRadius: 12 },
  cancel: { backgroundColor: theme.toolbar },
  btnText: { fontSize: 16, color: theme.text, fontWeight: '600' },
});
