# إعداد الحساب والاشتراك والإعلانات

كل ميزة هنا مطفأة حتى تضيف قيمها في GitHub:
`Settings > Secrets and variables > Actions`. بدون أي قيمة يُبنى التطبيق كما هو: بلا حساب ولا اشتراك.
النسخة التجريبية (Debug) تعرض إعلانات Google التجريبية دائماً، ويمكن إطفاؤها بالمتغير `ADS_ENABLED=false`.

## 1. Firebase (تسجيل الدخول ومزامنة التقدّم)
1. أنشئ مشروعاً في console.firebase.google.com (الخطة المجانية Spark تكفي).
2. Authentication > Sign-in method: فعّل **Email/Password** و **Google**.
3. Firestore Database > Create database (Production mode)، ثم تبويب Rules والصق محتوى `firebase/firestore.rules` واضغط Publish.
4. Project settings > Your apps > أضف تطبيق **Web** وانسخ كائن `firebaseConfig` كاملاً، وضعه في سر باسم:
   `FIREBASE_CONFIG`
5. شغّل بناءً موقّعاً (وسم `v*` أو تشغيل يدوي مع release). في صفحة التشغيل ستجد **بصمات مفتاح التوقيع** SHA1 و SHA256.
6. Project settings > Your apps > أضف تطبيق **Android** باسم الحزمة `com.godotnile.app` وألصق البصمتين.
   بعد الرفع على Google Play أضف أيضاً بصمتي **App signing key** من Play Console > Test and release > App integrity.
7. نزّل `google-services.json` (بعد إضافة البصمات وتفعيل Google) وضع محتواه كاملاً في سر باسم:
   `GOOGLE_SERVICES_JSON`

الدخول بالبريد يعمل في كل النسخ. الدخول بحساب Google يعمل في النسخة الموقّعة فقط، لأن النسخة التجريبية تُوقَّع بمفتاح مختلف في كل بناء.

## 2. اشتراك Google Play (برو)
1. في Play Console: Monetize with Play > Products > Subscriptions > Create subscription.
   - Product ID مثلاً: `godotnile_pro`
   - أضف Base plan شهري (Auto-renewing) وحدد السعر وفعّله.
2. أضف متغيراً (Variables، ليس Secret) باسم `PREMIUM_SKU` قيمته نفس الـ Product ID.
3. اختياري: `FREE_LEVEL` = 1 (المبتدئ مجاني، الافتراضي) أو 2 (المبتدئ والمتوسط مجانيان).
4. لتجربة الشراء بدون دفع: Setup > License testing وأضف بريدك، وارفع نسخة على مسار Internal testing.

ملاحظة مهمة: Google Play لا يقبل تسجيل حساب تاجر من السودان، فبيع الاشتراكات يحتاج ملف دفع (payments profile) في دولة مدعومة.

## 3. AdMob (حسابك الحالي فقط)
1. في apps.admob.com: Apps > Add app > Android، وأدخل اسم التطبيق.
2. انسخ **App ID** (صيغته `ca-app-pub-xxxxxxxxxxxxxxxx~yyyyyyyyyy`) في متغير باسم `ADMOB_APP_ID`.
3. Ad units > Add ad unit > **Interstitial**، وانسخ معرّفه (صيغته `ca-app-pub-xxxxxxxxxxxxxxxx/zzzzzzzzzz`) في متغير باسم `ADMOB_INTERSTITIAL`.
4. Privacy & messaging: أنشئ رسالة موافقة GDPR (التطبيق يعرضها تلقائياً عند الحاجة).
5. أضف ملف app-ads.txt في موقعك الذي تضعه في صفحة المتجر.
6. اختياري: `ADS_EVERY` = عدد الدروس بين كل إعلانين (الافتراضي 3).

المشتركون في برو لا يرون إعلانات.

## 4. قبل النشر
- قائمة النشر الكاملة وتفاصيل صفحة المتجر في ملف `store/PLAY-CHECKLIST.md`.
- صفحات الويب المطلوبة (سياسة الخصوصية، حذف الحساب) في جذر المستودع، وتُنشر عبر GitHub Pages:
  `https://skfk86.github.io/godot-nile/privacy-policy.html` و `https://skfk86.github.io/godot-nile/delete-account.html`
- بريد التواصل يُكتب مكان `CONTACT_EMAIL` في الصفحات الثلاث. البناء الموقّع يتوقف إن بقيت الكلمة.
- صور المتجر وصورة الميزة: سير العمل Store assets يلتقطها ويضعها في فرع `store-assets`.
