# שלבי הפרסום

## לפני הבנייה הראשונה
1. חשבון Expo, חשבון Apple Developer וחשבון Google Play Console.
2. החלטה סופית על מזהה האפליקציה (`com.kidstalk.app` ב-`app.json`). אחרי הפרסום אי אפשר לשנות אותו.
3. מילוי שם המפרסם ואימייל ציבורי ב-`privacy-policy.md`, ופרסום המדיניות בכתובת ציבורית.

## בנייה ובדיקה על מכשיר
```bash
npx eas-cli@latest login
npx eas-cli@latest init
npx eas-cli@latest build --profile preview --platform android
```
לבדוק בגרסה הזו על טלפון אמיתי:
- דמויות מהגרסה הקודמת עדיין קיימות אחרי העדכון, ונשמרות אחרי סגירה ופתיחה
- מיקרופון, צילום, גלריה וקול הדמות עובדים
- מעבר לאפליקציה אחרת סוגר את המיקרופון ואת אזור המבוגרים
- האפליקציה עובדת במצב טיסה

באנדרואיד גרסאות preview ו-production נבנות בלי הרשאת אינטרנט (`app.config.js`).

## בנייה ושליחה לחנויות
```bash
npx eas-cli@latest build --profile production --platform all
npx eas-cli@latest submit --platform android
npx eas-cli@latest submit --platform ios
```
אנדרואיד עולה כטיוטה למסלול הבדיקה הפנימית. iOS עולה ל-TestFlight. הפרסום לציבור נעשה ידנית בכל קונסולה.
