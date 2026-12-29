/* sw.js
 🔹 الوظيفة: حفظ ملفات التطبيق داخل الهاتف ليعمل دون إنترنت، وجلب التحديثات في الخلفية.
 🔹 الاستخدام: يعمل تلقائياً. عند رفع نسخة جديدة على GitHub تصل في الفتح التالي أو الذي يليه.
 🔹 يستخدمه: index.html (دالة setup). */
const CACHE='score-files';
const FILES=['./','manifest.webmanifest','fonts.css','logo.svg','icon-180.png','icon-192.png','icon-512.png'];

/* 🔹 التثبيت: تنزيل كل الملفات أول مرة */
self.addEventListener('install',e=>e.waitUntil(
  caches.open(CACHE).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>self.skipWaiting())));

/* 🔹 التفعيل: استلام الصفحة المفتوحة فوراً */
self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));

/* 🔹 الطلبات: من ذاكرة الهاتف أولاً، ثم تحديث النسخة المحفوظة في الخلفية */
self.addEventListener('fetch',e=>{
  const r=e.request, scope=self.registration.scope;
  if(r.method!=='GET'||!r.url.startsWith(scope)||r.url.includes('?u='))return; /* ?u= زر التحديث يجلب من الشبكة مباشرة */
  const key=r.mode==='navigate'?scope:r.url;
  e.respondWith((async()=>{
    const c=await caches.open(CACHE), old=await c.match(key);
    const net=fetch(key,{cache:'no-cache'}).then(async x=>{if(x.ok)await c.put(key,x.clone());return x});
    if(old){e.waitUntil(net.catch(()=>{}));return old}
    return net;
  })());
});
/* 🔹 نهاية sw.js */
