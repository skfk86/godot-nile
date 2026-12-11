#!/usr/bin/env sh
# يولّد قيمة السر KS_PASS عشوائياً ويكتبها في الملف signing-secrets.txt
# الملف لا يُرفع للمستودع (موجود في .gitignore). شغّله على جهازك فقط.
set -e
cd "$(dirname "$0")/.."
OUT="signing-secrets.txt"
if [ -f "$OUT" ]; then
  echo "الملف $OUT موجود من قبل، ولن أكتب فوقه حتى لا تضيع قيمتك القديمة."
  exit 1
fi
if command -v openssl >/dev/null 2>&1; then
  PASS=$(openssl rand -hex 24)
else
  PASS=$(LC_ALL=C tr -dc 'A-Za-z0-9' </dev/urandom | head -c 40)
fi
umask 077
cat > "$OUT" <<TXT
# أسرار توقيع جودو نايل. احفظ نسخة في مكان آمن (مدير كلمات مرور أو ملاحظة خاصة).
# بدون هذه القيمة لا تقدر تحدّث التطبيق على Google Play لاحقاً.
#
# أضفها في GitHub: المستودع ← Settings ← Secrets and variables ← Actions ← New repository secret
# الاسم: KS_PASS
# القيمة: السطر التالي بعد علامة =
KS_PASS=$PASS
TXT
echo "تم. افتح $OUT وانسخ قيمة KS_PASS إلى أسرار المستودع."
