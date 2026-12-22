import React from 'react';
import { Pressable, SafeAreaView, ScrollView, StyleSheet, Text, View } from 'react-native';
import { theme } from '../theme/colors';

// Shown inside the app, with no link out to the web. Keep in step with docs/store/privacy-policy.md.
const SECTIONS: [string, string][] = [
  ['מה נשמר', 'ציורים, דמויות שנגזרו מתמונה, שמות הדמויות, יעדי השיחה שהמבוגר כתב והבחירות במסך הפרטיות. הכול נשמר רק במכשיר, מוצפן. אין לנו שרת ואין לנו גישה למידע.'],
  ['מיקרופון', 'רק אם ההורה הדליק. האפליקציה מודדת עוצמת קול כדי לדעת שהילד דיבר. היא לא מזהה מילים. ההקלטה הזמנית נמחקת מיד בסוף התור.'],
  ['מצלמה וגלריה', 'רק אם ההורה הדליק. התמונה או הסרטון נשמרים זמנית במכשיר ונמחקים בסוף הגזירה. נשמרת רק הדמות שנגזרה. קבצים שכבר היו בגלריה לא נמחקים.'],
  ['קול הדמות', 'הטקסט מוקרא על ידי מנוע הדיבור של המכשיר. האפליקציה בוחרת קול שפועל בלי רשת כשיש כזה במכשיר. מנוע הדיבור שייך ליצרן המכשיר וכפוף להגדרות שלו.'],
  ['שיתוף', 'האפליקציה לא שולחת מידע לאף אחד. אין פרסומות, אין כלי מעקב או סטטיסטיקה, ואין רכישות.'],
  ['מחיקה וביטול הסכמה', 'באזור המבוגרים אפשר לכבות את המיקרופון והמצלמה ולמחוק את כל המידע. מחיקת הדמות או הסרת האפליקציה מהמכשיר מוחקות גם הן.'],
];

export default function PrivacyPolicy({ onClose }: { onClose: () => void }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <Pressable onPress={onClose} style={{ padding: 10 }} accessibilityRole="button" accessibilityLabel="סגירה">
            <Text style={{ fontSize: 20 }}>✕</Text>
          </Pressable>
          <Text style={styles.h1}>מדיניות פרטיות</Text>
        </View>
        {SECTIONS.map(([title, body]) => (
          <View key={title}>
            <Text style={styles.h2}>{title}</Text>
            <Text style={styles.p}>{body}</Text>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, paddingTop: 48, gap: 16, width: '100%', maxWidth: 620, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontSize: 24, fontWeight: '700', color: theme.text },
  h2: { fontSize: 18, fontWeight: '700', color: theme.text, textAlign: 'right' },
  p: { fontSize: 16, color: theme.text, textAlign: 'right', lineHeight: 24 },
});
