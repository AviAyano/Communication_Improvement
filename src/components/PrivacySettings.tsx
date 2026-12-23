import { getRecordingPermissionsAsync, requestRecordingPermissionsAsync } from 'expo-audio';
import React, { useEffect, useState } from 'react';
import { AppState, Linking, Platform, Pressable, StyleSheet, Switch, View } from 'react-native';
import { theme } from '../theme/colors';
import T from '../ui/T';
import Icon, { IconName } from '../ui/Icon';

export type Choices = { mic: boolean; camera: boolean; echo: boolean };

// The microphone and camera start off, and can be changed at any time in the adult area.
// `showEcho` adds the switch for repeating the child's words (adult area only).
export default function PrivacySettings({
  value,
  onChange,
  showEcho,
}: {
  value: Choices;
  onChange: (c: Choices) => void;
  showEcho?: boolean;
}) {
  // The phone has its own microphone permission. Ask for it here, while the parent is looking,
  // and say so when it is blocked: otherwise the switch is on but the microphone never opens.
  const [blocked, setBlocked] = useState(false);
  useEffect(() => {
    if (!value.mic) return setBlocked(false);
    const check = () =>
      getRecordingPermissionsAsync()
        .then((p) => setBlocked(!p.granted && !p.canAskAgain))
        .catch(() => {});
    check();
    const sub = AppState.addEventListener('change', (s) => s === 'active' && check()); // back from the settings
    return () => sub.remove();
  }, [value.mic]);

  const setMic = (mic: boolean) => {
    onChange({ ...value, mic });
    if (mic) {
      requestRecordingPermissionsAsync()
        .then((p) => setBlocked(!p.granted))
        .catch(() => {});
    }
  };

  return (
    <View style={{ gap: 10 }}>
      <Row
        icon="mic"
        title="מיקרופון"
        text="כדי שהדמות תדע מתי הילד מדבר. לפעמים היא משמיעה לילד שוב את מה שאמר. ההקלטה נשארת במכשיר ונמחקת מיד אחר כך."
        on={value.mic}
        set={setMic}
      />
      {value.mic && blocked ? (
        <Pressable
          accessibilityRole="button"
          disabled={Platform.OS === 'web'}
          onPress={() => Linking.openSettings()}
          style={styles.blocked}
        >
          <T weight="bold" style={styles.text}>
            הטלפון חוסם את המיקרופון. לחצו כאן כדי לאשר אותו בהגדרות הטלפון.
          </T>
        </Pressable>
      ) : null}
      {showEcho && value.mic ? (
        <Row
          icon="ear"
          title="לחזור על דברי הילד"
          text="פעם או פעמיים בחצי שעה הדמות משמיעה לילד את מה שאמר, בקול שלו. אפשר לכבות אם לא נעים לו לשמוע את עצמו."
          on={value.echo}
          set={(echo) => onChange({ ...value, echo })}
        />
      ) : null}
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
  blocked: { backgroundColor: '#FFE9C7', borderRadius: 14, padding: 14, minHeight: 48 },
  title: { fontSize: 17, color: theme.text, textAlign: 'right' },
  text: { fontSize: 14, color: theme.text, textAlign: 'right', lineHeight: 20 },
});
