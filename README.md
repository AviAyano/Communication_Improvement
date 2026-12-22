# מדברים בציור (kids-talk)

אפליקציית Expo / React Native. ראו [PLAN.md](PLAN.md) לתוכנית.

## הרצה מקומית
דרוש Node.js 20 ומעלה.

```bash
npm install
npx expo start
```

- **בטלפון:** התקינו את Expo Go (App Store / Google Play) וסרקו את קוד ה-QR שמופיע במסוף. הטלפון והמחשב צריכים להיות באותה רשת Wi-Fi.
- **בדפדפן:** לחצו `w` במסוף (או `npx expo start --web`).
- **סימולטור:** `i` ל-iOS (Mac עם Xcode) או `a` ל-Android (Android Studio).

## מבנה
- `App.tsx` — מסך הבית
- `src/components/` — משטח ציור, סרגל כלים, מיקרופון וקולות, שער הורים, אזור מבוגרים
- `src/model/` — מודל נתונים וקולות
- `src/theme/` — צבעים רגועים

## בדיקות
```bash
npx tsc --noEmit
npm test
```

## פרסום
ראו [docs/store/RELEASE.md](docs/store/RELEASE.md).
