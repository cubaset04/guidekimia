/* Keeps the web app on the phone, so it works in a lab with no internet. Change VERSION with every update. */
const VERSION='gk-web-16';
const FILES=['./','app.css','app.js','scene.js','data.js','results.js','play-data.js','play.js','snd/drop.wav','snd/pour.wav','snd/fizz.wav','snd/bubble.wav','snd/flame.wav','snd/click.wav','snd/swish.wav','snd/tick.wav','snd/good.wav','snd/oops.wav','tracker.js','lib/cv.js','lib/aruco.js','manifest.webmanifest','icon-180.png','icon-192.png','../img/icon.svg','../fonts/gabarito-latin-wght-normal.woff2','../fonts/atkinson-hyperlegible-next-latin-wght-normal.woff2'];
addEventListener('install',e=>e.waitUntil(caches.open(VERSION).then(c=>c.addAll(FILES.map(f=>new Request(f,{cache:'reload'})))).then(()=>skipWaiting())));
addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('gk-web-')&&n!==VERSION).map(n=>caches.delete(n)))).then(()=>clients.claim())));
addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith(caches.open(VERSION).then(c=>c.match(r,{ignoreSearch:true}).then(hit=>hit||fetch(r))))});
