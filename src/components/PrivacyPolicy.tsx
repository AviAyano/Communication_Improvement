import React from 'react';
import { ScrollView, StyleSheet, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { theme } from '../theme/colors';
import T from '../ui/T';
import ToyButton from '../ui/ToyButton';

// Shown inside the app, with no link out to the web. Keep in step with docs/privacy/index.html.
const SECTIONS: [string, string][] = [
  [
    'מה נשמר',
    'ציורים, דמויות שנגזרו מתמונה, שמות הדמויות, יעדי השיחה שהמבוגר כתב והבחירות במסך הפרטיות. הכול נשמר רק במכשיר, מוצפן. אין לנו שרת ואין לנו גישה למידע.',
  ],
  [
    'מיקרופון',
    'רק אם ההורה הדליק. האפליקציה מודדת עוצמת קול כדי לדעת שהילד דיבר. היא לא מזהה מילים. מדי פעם הדמות משמיעה לילד שוב את מה שאמר, מתוך ההקלטה הזמנית. ההקלטה לא יוצאת מהמכשיר, ונמחקת בסוף התור או מיד אחרי ההשמעה. אפשר לכבות את החזרה באזור המבוגרים.',
  ],
  [
    'מצלמה וגלריה',
    'רק אם ההורה הדליק. התמונה או הסרטון נשמרים זמנית במכשיר ונמחקים בסוף הגזירה. נשמרת רק הדמות שנגזרה. קבצים שכבר היו בגלריה לא נמחקים.',
  ],
  [
    'קול הדמות',
    'הטקסט מוקרא על ידי מנוע הדיבור של המכשיר. האפליקציה בוחרת קול שפועל בלי רשת כשיש כזה במכשיר. מנוע הדיבור שייך ליצרן המכשיר וכפוף להגדרות שלו.',
  ],
  ['שיתוף', 'האפליקציה לא שולחת מידע לאף אחד. אין פרסומות, אין כלי מעקב או סטטיסטיקה, ואין רכישות.'],
  [
    'מחיקה וביטול הסכמה',
    'באזור המבוגרים אפשר לכבות את המיקרופון והמצלמה ולמחוק את כל המידע. מחיקת הדמות או הסרת האפליקציה מהמכשיר מוחקות גם הן.',
  ],
  ['יצירת קשר', 'המפרסם: Avi A. לשאלות על פרטיות: avi.a.heystory@gmail.com'],
];

export default function PrivacyPolicy({ onClose }: { onClose: () => void }) {
  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: 'white' }}>
      <ScrollView contentContainerStyle={styles.page}>
        <View style={styles.header}>
          <ToyButton size={48} icon="close" a11y="סגירה" onPress={onClose} />
          <T weight="bold" style={styles.h1}>
            מדיניות פרטיות
          </T>
        </View>
        {SECTIONS.map(([title, body]) => (
          <View key={title}>
            <T weight="bold" style={styles.h2}>
              {title}
            </T>
            <T style={styles.p}>{body}</T>
          </View>
        ))}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  page: { padding: 24, paddingTop: 16, gap: 16, width: '100%', maxWidth: 620, alignSelf: 'center' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  h1: { fontSize: 24, color: theme.text },
  h2: { fontSize: 18, color: theme.text, textAlign: 'right' },
  p: { fontSize: 16, color: theme.text, textAlign: 'right', lineHeight: 24 },
});
