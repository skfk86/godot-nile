// يلتقط صور المتجر (1080×1920) وصورة الميزة (1024×500) بمتصفح Chrome في GitHub Actions.
// التشغيل: node store/shots.cjs <مجلد الإخراج>   (يحتاج playwright-core و Google Chrome)
const fs = require('fs'), path = require('path'), http = require('http');
const {chromium} = require('playwright-core');
const OUT = path.resolve(process.argv[2] || 'store-out');
const ROOT = path.resolve(__dirname, '..');
for (const d of ['raw', 'framed']) fs.mkdirSync(path.join(OUT, d), {recursive: true});

const TYPES = {'.html':'text/html; charset=utf-8', '.js':'text/javascript', '.css':'text/css', '.png':'image/png', '.woff2':'font/woff2', '.svg':'image/svg+xml'};
const srv = http.createServer((q, r) => {
  const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
  r.writeHead(200, {'content-type': TYPES[path.extname(f)] || 'application/octet-stream'}); fs.createReadStream(f).pipe(r);
}).listen(8765);

// حالة طالب في منتصف الطريق حتى تبدو الشاشات حيّة
function seed(){
  const dk = d => { const z = new Date(d.getTime() - d.getTimezoneOffset() * 60000); return z.toISOString().slice(0, 10); };
  const done = {}, quiz = {}, days = {};
  ['u1l1','u1l2','u1l3','u1l4','u1l5','u2l1','u2l2','u2l3','u2l4','u2l5','u3l1','u3l2'].forEach((id, i) => { done[id] = Date.now() - (12 - i) * 864e5; quiz[id] = 3; });
  [30, 55, 40, 70, 25, 60, 35].forEach((v, i) => { const d = new Date(); d.setDate(d.getDate() - (6 - i)); days[dk(d)] = v; });
  localStorage.setItem('godotnile.v1', JSON.stringify({done, quiz, days, xp: 940, streak: 6, best: 9, lastDay: dk(new Date()),
    qa: {r: 41, t: 46}, ach: {first: Date.now(), ten: Date.now(), unit: Date.now(), perfect: Date.now()}, fav: {}, last: 'u3l3', theme: 'dark', motion: true}));
}

const SHOTS = [
  {id: '1-home',  cap: 'تعلّم صناعة الألعاب بالعربي', sub: 'من الصفر حتى تنشر لعبتك الأولى', go: `__GN.tab('home')`},
  {id: '2-path',  cap: 'طريق واضح خطوة بخطوة', sub: 'مبتدئ، متوسط، ثم محترف', go: `__GN.tab('path')`},
  {id: '3-lesson', cap: 'شرح مبسّط برسوم متحركة', sub: 'كل درس فيه رسم يوضّح الفكرة', go: `__GN.show('lesson','u2l1','fwd')`, scroll: '.fig'},
  {id: '4-code',  cap: 'أمثلة كود GDScript جاهزة', sub: 'انسخ الكود وجرّبه في المحرّر', go: `__GN.show('lesson','u3l1','fwd')`, scroll: '.codebox'},
  {id: '5-quiz',  cap: 'اختبر فهمك بعد كل درس', sub: 'أسئلة وتحديات تثبّت المعلومة', go: `__GN.show('lesson','u1l3','fwd')`, scroll: '#quiz'},
  {id: '6-ref',   cap: 'مرجع سريع لكل ما تحتاجه', sub: 'أكثر من ١٠٠ بطاقة مع بحث عربي', go: `__GN.tab('ref')`},
  {id: '7-stats', cap: 'تابع تقدّمك وإنجازاتك', sub: 'نقاط وسلسلة أيام وأوسمة', go: `__GN.tab('stats')`},
];

const frame = (img, cap, sub) => `<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8">
<link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;900&display=block" rel="stylesheet">
<style>html,body{margin:0;width:1080px;height:1920px;overflow:hidden}
body{font-family:Cairo,sans-serif;background:radial-gradient(900px 700px at 25% 8%,rgba(95,176,255,.38),transparent 70%),linear-gradient(160deg,#1d4f86,#0f2742 55%,#081321);color:#fff;text-align:center}
h1{font-size:76px;font-weight:900;margin:96px 60px 0;line-height:1.25}p{font-size:40px;font-weight:600;color:#ffd27a;margin:18px 60px 0}
.ph{position:absolute;left:50%;top:420px;transform:translateX(-50%);width:800px;height:1422px;border-radius:64px;padding:18px;background:#0a1420;box-shadow:0 40px 90px rgba(0,0,0,.55),inset 0 0 0 3px rgba(255,255,255,.08)}
.ph img{width:100%;height:100%;border-radius:48px;display:block;object-fit:cover;object-position:top}
.wave{position:absolute;left:0;right:0;bottom:0;height:170px;background:linear-gradient(90deg,#3fd0c9,#3d8fd6);opacity:.16;clip-path:path('M0 80 C180 20 360 20 540 80 S900 140 1080 80 V170 H0Z')}</style></head>
<body><h1>${cap}</h1><p>${sub}</p><div class="wave"></div><div class="ph"><img src="data:image/png;base64,${img}"></div></body></html>`;

(async () => {
  const browser = await chromium.launch({executablePath: process.env.CHROME || '/usr/bin/google-chrome', args: ['--no-sandbox']});
  const ctx = await browser.newContext({viewport: {width: 360, height: 640}, deviceScaleFactor: 3, locale: 'ar', hasTouch: true, isMobile: true});
  await ctx.addInitScript(seed);
  const page = await ctx.newPage();
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto('http://localhost:8765/src/index.html');
  await page.waitForFunction(() => window.__GN, null, {timeout: 20000});
  await page.evaluate(() => document.fonts.ready);
  await page.waitForTimeout(1500);
  const raws = {};
  for (const s of SHOTS){
    await page.evaluate(`${s.go}`);
    await page.waitForTimeout(900);
    if (s.scroll) await page.evaluate(sel => { const el = document.querySelector(sel); if (el){ window.scrollBy(0, el.getBoundingClientRect().top - 120); } }, s.scroll);
    await page.waitForTimeout(1400);
    const f = path.join(OUT, 'raw', s.id + '.png');
    await page.screenshot({path: f});
    raws[s.id] = fs.readFileSync(f).toString('base64');
    console.log('shot', s.id);
  }
  // إطارات تسويقية بنص عربي
  const fp = await browser.newPage({viewport: {width: 1080, height: 1920}, deviceScaleFactor: 1});
  for (const s of SHOTS){
    await fp.setContent(frame(raws[s.id], s.cap, s.sub), {waitUntil: 'networkidle'});
    await fp.evaluate(() => document.fonts.ready);
    await fp.screenshot({path: path.join(OUT, 'framed', s.id + '.png')});
  }
  // صورة الميزة 1024×500
  const icon = fs.readFileSync(path.join(ROOT, 'assets/icon-only.png')).toString('base64');
  await fp.setViewportSize({width: 1024, height: 500});
  await fp.setContent(`<!DOCTYPE html><html dir="rtl"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;900&display=block" rel="stylesheet">
  <style>html,body{margin:0;width:1024px;height:500px;overflow:hidden}body{font-family:Cairo,sans-serif;color:#fff;background:radial-gradient(600px 420px at 80% 10%,rgba(95,176,255,.35),transparent 70%),linear-gradient(135deg,#1d4f86,#0f2742 55%,#081321);position:relative}
  .t{position:absolute;right:56px;top:92px;width:400px;z-index:2}.t img{width:96px;height:96px;border-radius:26px;box-shadow:0 12px 30px rgba(0,0,0,.4)}
  h1{font-size:72px;font-weight:900;margin:14px 0 0;line-height:1.1}p{font-size:28px;font-weight:600;color:#ffd27a;margin:8px 0 0;line-height:1.45}
  .ph{position:absolute;left:56px;top:46px;width:250px;height:445px;border-radius:30px;padding:9px;background:#0a1420;transform:rotate(-6deg);box-shadow:0 24px 60px rgba(0,0,0,.5)}
  .ph2{left:250px;top:96px;transform:rotate(5deg);z-index:-0;opacity:.95}
  .ph img{width:100%;height:100%;border-radius:22px;object-fit:cover;object-position:top}
  .wave{position:absolute;left:0;right:0;bottom:0;height:110px;background:linear-gradient(90deg,#3fd0c9,#3d8fd6);opacity:.18;clip-path:path('M0 50 C170 10 340 10 512 50 S850 90 1024 50 V110 H0Z')}</style></head>
  <body><div class="wave"></div><div class="ph ph2"><img src="data:image/png;base64,${raws['2-path']}"></div><div class="ph"><img src="data:image/png;base64,${raws['3-lesson']}"></div>
  <div class="t"><img src="data:image/png;base64,${icon}"><h1>جيم نايل</h1><p>تعلّم صناعة الألعاب بالعربي<br>من الصفر حتى تنشر لعبتك</p></div></body></html>`, {waitUntil: 'networkidle'});
  await fp.evaluate(() => document.fonts.ready);
  await fp.screenshot({path: path.join(OUT, 'feature-graphic-1024x500.png')});
  console.log('page errors:', errs.length ? errs : 'none');
  fs.writeFileSync(path.join(OUT, 'page-errors.txt'), errs.join('\n') || 'none');
  await browser.close(); srv.close();
  if (errs.length) process.exitCode = 1;
})().catch(e => { console.error(e); process.exit(1); });
