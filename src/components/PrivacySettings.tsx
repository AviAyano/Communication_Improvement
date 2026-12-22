import React from 'react';
import { StyleSheet, Switch, View } from 'react-native';
import { theme } from '../theme/colors';
import T from '../ui/T';
import Icon, { IconName } from '../ui/Icon';

export type Choices = { mic: boolean; camera: boolean };

// The two choices a parent makes. Both start off, and can be changed at any time in the adult area.
export default function PrivacySettings({ value, onChange }: { value: Choices; onChange: (c: Choices) => void }) {
  return (
    <View style={{ gap: 10 }}>
      <Row
        icon="mic"
        title="מיקרופון"
        text="כדי שהדמות תדע מתי הילד מדבר. נבדקת רק עוצמת הקול, וההקלטה הזמנית נמחקת מיד."
        on={value.mic}
        set={(mic) => onChange({ ...value, mic })}
      />
      <Row
        icon="camera"
        title="מצלמה וגלריה"
        text="כדי להפוך ציור או צעצוע לדמות. נשמרת רק הדמות שנגזרה, והצילום המלא נמחק."
        on={value.camera}
        set={(camera) => onChange({ ...value, camera })}
      />
    </View>
  );
}

function Row({
  icon,
  title,
  text,
  on,
  set,
}: {
  icon: IconName;
  title: string;
  text: string;
  on: boolean;
  set: (v: boolean) => void;
}) {
  return (
    <View style={styles.row}>
      <Icon name={icon} size={40} />
      <Switch value={on} onValueChange={set} accessibilityLabel={title} trackColor={{ true: theme.accent }} />
      <View style={{ flex: 1 }}>
        <T weight="bold" style={styles.title}>
          {title}
        </T>
        <T style={styles.text}>{text}</T>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row-reverse',
    alignItems: 'center',
    gap: 12,
    backgroundColor: theme.toolbar,
    borderRadius: 14,
    padding: 14,
  },
  title: { fontSize: 17, color: theme.text, textAlign: 'right' },
  text: { fontSize: 14, color: theme.text, textAlign: 'right', lineHeight: 20 },
});
