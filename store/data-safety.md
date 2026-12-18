# إجابات نموذج أمان البيانات (Data safety) و "محتوى التطبيق"

> الإجابات تفترض أنك فعّلت: تسجيل الدخول (Firebase) والإعلانات (AdMob). إن لم تفعّل تسجيل الدخول احذف بنود البريد والاسم ومعرّف المستخدم والتقدّم.

## Data collection and security
- Does your app collect or share any of the required user data types? → **Yes**
- Is all of the user data collected by your app encrypted in transit? → **Yes**
- Which of the following methods of account creation does your app support? → **Username and password** + **OAuth (Sign in with Google)**
- Delete account URL (رابط حذف الحساب):
```
https://skfk86.github.io/godot-nile/delete-account.html
```
- Do you provide a way for users to request that some or all of their data is deleted, without requiring them to delete their account? → **No** (الحذف يكون مع الحساب)

## Data types
| الفئة > النوع | Collected | Shared | Optional? | Purposes |
|---|---|---|---|---|
| Personal info > Email address | Yes | No | Optional | App functionality, Account management |
| Personal info > Name | Yes | No | Optional | App functionality, Account management |
| Personal info > User IDs | Yes | No | Optional | App functionality, Account management |
| App activity > Other actions (تقدّم التعلّم) | Yes | No | Optional | App functionality |
| App activity > App interactions | Yes | Yes | Required | Advertising or marketing, Analytics, Fraud prevention, security, and compliance |
| Location > Approximate location (من عنوان IP عبر AdMob) | Yes | Yes | Required | Advertising or marketing, Analytics, Fraud prevention, security, and compliance |
| App info and performance > Crash logs | Yes | Yes | Required | Analytics, Fraud prevention, security, and compliance |
| App info and performance > Diagnostics | Yes | Yes | Required | Analytics, Fraud prevention, security, and compliance |
| Device or other IDs > Device or other IDs | Yes | Yes | Required | Advertising or marketing, Analytics, Fraud prevention, security, and compliance |

بنود AdMob (التفاعلات، الموقع التقريبي، الأعطال، التشخيص، المعرّفات) مأخوذة من دليل Google الرسمي لإفصاح AdMob. لا تذكر بيانات الدفع: Google Play Billing يتولاها ولا تُذكر في النموذج.

## باقي نماذج App content
- **Privacy policy:**
```
https://skfk86.github.io/godot-nile/privacy-policy.html
```
- **Ads:** Yes, my app contains ads
- **App access:** All functionality is available without special access (الحساب اختياري). إن فعّلت برو اكتب في الملاحظة: المستوى المبتدئ مجاني، والمستويان الآخران باشتراك، ولا يلزم أي حساب.
- **Content rating:** انظر content-rating.md
- **Target audience and content:** الأعمار **13-15** و **16-17** و **18 وما فوق** فقط (لا تختر أقل من 13، وإلا تنطبق سياسة العائلات). Appeal to children? → **No**
- **Advertising ID:** Yes → Advertising or marketing، Analytics، Fraud prevention, security, and compliance
- **Government apps:** No · **Financial features:** My app doesn't provide any financial features · **Health:** No health features · **News app:** No · **COVID-19:** No · **Data safety:** الجدول أعلاه
