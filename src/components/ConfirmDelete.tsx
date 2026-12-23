import React from 'react';
import { Modal, StyleSheet, View } from 'react-native';
import Icon from '../ui/Icon';
import T from '../ui/T';
import ToyButton from '../ui/ToyButton';

// A second check before deleting the character. Big picture buttons so a
// non-reading child can answer too. "No" is first and the default-looking choice.
export default function ConfirmDelete({ visible, onYes, onNo }: { visible: boolean; onYes: () => void; onNo: () => void }) {
  return (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onNo}>
      <View style={styles.backdrop}>
        <View style={styles.card}>
          <Icon name="trash" size={64} />
          <T weight="bold" center style={{ fontSize: 24 }}>
            למחוק?
          </T>
          <View style={styles.row}>
            <ToyButton size={92} face="leaf" icon="friendly" label="לא, להשאיר" onPress={onNo} />
            <ToyButton size={92} face="rose" icon="trash" label="כן, למחוק" onPress={onYes} />
          </View>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  backdrop: { flex: 1, backgroundColor: '#0005', alignItems: 'center', justifyContent: 'center' },
  card: { backgroundColor: 'white', borderRadius: 24, padding: 24, alignItems: 'center', gap: 12, width: 340 },
  row: { flexDirection: 'row', gap: 28 },
});
