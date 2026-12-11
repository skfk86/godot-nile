// يفعّل الميزات الاختيارية وقت البناء في GitHub Actions حسب الأسرار والمتغيرات.
// لا شيء من هذه القيم يُحفظ في المستودع. كل ميزة لم تُضبط قيمها تبقى مطفأة.
const fs = require('fs');
const env = k => (process.env[k] || '').trim();
const out = (k, v) => fs.appendFileSync(process.env.GITHUB_OUTPUT || '/dev/null', `${k}=${v}\n`);
const note = m => console.log('::notice::' + m);
const warn = m => console.log('::warning::' + m);
const release = env('IS_RELEASE') === 'true';
const pkg = JSON.parse(fs.readFileSync('package.json'));
const cap = JSON.parse(fs.readFileSync('capacitor.config.json'));
cap.plugins = cap.plugins || {};
const cfg = {};

// SMOKE=true: اختبار بناء فقط بقيم وهمية للتأكد أن كل الإضافات تُبنى معاً. لا يُستخدم للنشر.
if (env('SMOKE') === 'true' && !release) {
  process.env.FIREBASE_CONFIG = process.env.FIREBASE_CONFIG || '{"apiKey":"smoke","projectId":"smoke-test","appId":"1:1:android:1"}';
  process.env.GOOGLE_SERVICES_JSON = process.env.GOOGLE_SERVICES_JSON || JSON.stringify({
    project_info: {project_number: '123456789012', project_id: 'smoke-test', storage_bucket: 'smoke-test.appspot.com'},
    client: [{client_info: {mobilesdk_app_id: '1:123456789012:android:0123456789abcdef', android_client_info: {package_name: cap.appId}},
      oauth_client: [{client_id: '123456789012-smoke.apps.googleusercontent.com', client_type: 3}],
      api_key: [{current_key: 'AIzaSmokeTestKeyOnly00000000000000000'}],
      services: {appinvite_service: {other_platform_oauth_client: [{client_id: '123456789012-smoke.apps.googleusercontent.com', client_type: 3}]}}}],
    configuration_version: '1'});
  process.env.PREMIUM_SKU = process.env.PREMIUM_SKU || 'smoke_pro';
  note('بناء اختبار بقيم وهمية');
}

// ---------- Firebase (تسجيل الدخول ومزامنة التقدّم) ----------
// FIREBASE_CONFIG: الصق كائن firebaseConfig كما يعطيك Firebase (بصيغة JSON أو كما هو في كود الويب).
const raw = env('FIREBASE_CONFIG');
if (raw) {
  const fb = {};
  for (const m of raw.matchAll(/["']?(apiKey|authDomain|projectId|storageBucket|messagingSenderId|appId)["']?\s*:\s*["']([^"']+)["']/g)) fb[m[1]] = m[2];
  if (fb.apiKey && fb.projectId && fb.appId) { cfg.firebase = fb; note('تسجيل الدخول مفعّل (Firebase ' + fb.projectId + ')'); }
  else warn('FIREBASE_CONFIG موجود لكن ناقص: يلزم apiKey و projectId و appId. تسجيل الدخول مطفأ.');
}
// GOOGLE_SERVICES_JSON: محتوى ملف google-services.json كاملاً. يفعّل زر الدخول بحساب Google.
const gs = env('GOOGLE_SERVICES_JSON');
if (cfg.firebase && gs) {
  try {
    const j = JSON.parse(gs);
    const ok = (j.client || []).some(c => c.client_info && c.client_info.android_client_info && c.client_info.android_client_info.package_name === cap.appId);
    if (!ok) throw new Error('الملف لا يحتوي تطبيق أندرويد باسم ' + cap.appId);
    fs.writeFileSync('google-services.json', JSON.stringify(j, null, 2));
    pkg.dependencies['@capacitor-firebase/authentication'] = '8.7.0';
    pkg.dependencies['firebase'] = '^12.6.0';
    cap.plugins.FirebaseAuthentication = {skipNativeAuth: true, providers: ['google.com']};
    cfg.google = true; out('google', 'true');
    note('الدخول بحساب Google مفعّل');
  } catch (e) { warn('GOOGLE_SERVICES_JSON غير صالح: ' + e.message + '. الدخول بحساب Google مطفأ.'); }
}

// ---------- اشتراك Google Play ----------
// PREMIUM_SKU (متغير): معرّف الاشتراك في Play Console مثل godotnile_pro. بدونه كل المحتوى مجاني.
const sku = env('PREMIUM_SKU');
if (sku) {
  if (!/^[a-z0-9][a-z0-9._]{0,98}$/.test(sku)) warn('PREMIUM_SKU غير صالح: أحرف إنجليزية صغيرة وأرقام و . و _ فقط. الاشتراك مطفأ.');
  else {
    pkg.dependencies['capacitor-plugin-cdv-purchase'] = '13.20.1';
    cfg.premium = true; cfg.sku = sku; cfg.freeLevel = +(env('FREE_LEVEL') || 1);
    out('iap', 'true'); note('اشتراك برو مفعّل: ' + sku);
  }
}

// ---------- إعلانات AdMob (حسابك الحالي فقط) ----------
// النسخة التجريبية (Debug): إعلانات Google التجريبية دائماً، لا تحتاج أي قيمة.
// النسخة الموقّعة: ADMOB_APP_ID و ADMOB_INTERSTITIAL من حسابك. ADS_ENABLED=false يطفئ الإعلانات كلياً.
const TEST_APP = 'ca-app-pub-3940256099942544~3347511713', TEST_INTER = 'ca-app-pub-3940256099942544/1033173712';
if (env('ADS_ENABLED') !== 'false') {
  let appId = '', inter = '', test = false;
  if (!release) { appId = TEST_APP; inter = TEST_INTER; test = true; }
  else {
    appId = env('ADMOB_APP_ID'); inter = env('ADMOB_INTERSTITIAL');
    if (!/^ca-app-pub-\d{16}~\d{10}$/.test(appId) || !/^ca-app-pub-\d{16}\/\d{10}$/.test(inter)) {
      warn('النسخة الموقّعة بدون إعلانات: أضف المتغيرين ADMOB_APP_ID و ADMOB_INTERSTITIAL بالصيغة الصحيحة.');
      appId = '';
    }
  }
  if (appId) {
    pkg.dependencies['@capacitor-community/admob'] = '8.5.1';
    cfg.ads = {on: true, inter, test, every: +(env('ADS_EVERY') || 3)};
    out('admob_app_id', appId);
    note('الإعلانات مفعّلة' + (test ? ' (إعلانات تجريبية)' : ''));
  }
}

fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2) + '\n');
fs.writeFileSync('capacitor.config.json', JSON.stringify(cap, null, 2) + '\n');
fs.writeFileSync('src/config.js', '// كُتب وقت البناء\nwindow.GN_CFG = ' + JSON.stringify(cfg) + ';\n');
console.log('GN_CFG features:', Object.keys(cfg).join(', ') || 'none');
