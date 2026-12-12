import React from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/colors';

// A second check before deleting the character. Big picture buttons so a
// non-reading child can answer too. "No" is first and the default-looking choice.
export default function ConfirmDelete({
  visible,
  onYes,
  onNo,
}: {
  visible: boolean;
  onYes: () => void;
  onNo: () => void;
}) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onNo}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Text style={styles.big}>🗑️</Text>
          <Text style={styles.title}>למחוק את הדמות?</Text>
          <View style={styles.row}>
            <Pressable
              onPress={onNo}
              style={[styles.btn, { backgroundColor: '#E3F1E6' }]}
              accessibilityRole="button"
              accessibilityLabel="לא, להשאיר את הדמות"
            >
              <Text style={styles.emoji}>✋</Text>
              <Text style={styles.label}>לא, להשאיר</Text>
            </Pressable>
            <Pressable
              onPress={onYes}
              style={[styles.btn, { backgroundColor: '#FBE4E2' }]}
              accessibilityRole="button"
              accessibilityLabel="כן, למחוק את הדמות"
            >
              <Text style={styles.emoji}>👍</Text>
              <Text style={styles.label}>כן, למחוק</Text>
            </Pressable>
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0005', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: 'white', borderRadius: 24, padding: 24, alignItems: 'center', gap: 12, width: 340 },
  big: { fontSize: 48 },
  title: { fontSize: 24, fontWeight: '700', color: theme.text },
  row: { flexDirection: 'row', gap: 14 },
  btn: { width: 136, height: 120, borderRadius: 20, alignItems: 'center', justifyContent: 'center', gap: 6 },
  emoji: { fontSize: 40 },
  label: { fontSize: 18, color: theme.text, fontWeight: '600' },
});
