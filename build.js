/*
 Barakah Daily static site builder.
 Usage:  node build.js                      (uses SITE_URL below)
         SITE_URL=https://yourdomain.com node build.js
 Reads the content engine inside index.html and writes real HTML pages:
   articles/<slug>/index.html   (1000 articles)
   category/<cat>/index.html and category/<cat>/page/N/index.html
   about/ contact/ privacy/ disclaimer/  404.html
   assets/style.css  assets/static.js  sitemap.xml  robots.txt
 and refreshes the crawlable article list inside index.html (between the SSR markers).
*/
const fs = require('fs'), path = require('path');
const ROOT = __dirname;
const SITE_URL = process.env.SITE_URL || 'https://hecolister-gif.github.io/barakah-daily';
const ORIGIN = SITE_URL.replace(/\/+$/, '') + '/';
const BASE = new URL(ORIGIN).pathname;          // "/barakah-daily/" or "/"
const NAME = 'Barakah Daily';
const BASE_DATE = '2026-12-20';
const PER = 12;
const ISSUES = 'https://github.com/hecolister-gif/barakah-daily/issues';

const src = fs.readFileSync(path.join(ROOT, 'index.html'), 'utf8');
const engineSrc = src.match(/<script id="engine">([\s\S]*?)<\/script>/)[1];
const css = src.match(/<style>([\s\S]*?)<\/style>/)[1];
const E = new Function(engineSrc + ';return ENGINE')();
const idx = E.index(BASE_DATE);

const CATS = {
  dua: { n: 'Daily Dua & Prayer', h: 'Daily Dua &amp; Prayer', d: 'Authentic daily duas with Arabic text, transliteration and meaning, plus simple ways to build the habit of remembering Allah through the day. Written for Nigerian Muslims and Muslims worldwide.' },
  money: { n: 'Halal Money', h: 'Halal Money', d: 'Practical, halal ways to earn, save and give in Nigeria: side hustles, business ideas, zakat, sadaqah, budgeting and avoiding riba, with clear steps and honest warnings.' },
  health: { n: 'Daily Health', h: 'Daily Health', d: 'Simple daily health habits for busy Nigerians: everyday foods, sleep, movement and wellbeing, explained with an Islamic perspective on caring for the body as a trust from Allah.' }
};
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const fmtDate = s => { const [y, m, d] = s.split('-').map(Number); return d + ' ' + MONTHS[m - 1] + ' ' + y; };
const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const hsh = n => { const x = Math.sin(n * 12.9898) * 43758.5453; return x - Math.floor(x); };
const pop = p => 150 + ((p.id * 53) % 700);
const aurl = p => BASE + 'articles/' + p.slug + '/';
const curl = (c, n) => BASE + 'category/' + c + '/' + (n > 1 ? 'page/' + n + '/' : '');
const abs = u => ORIGIN.replace(/\/$/, '') + u.slice(BASE.length - 1);

function cover(p) {
  const pal = { dua: ['#064d29', '#12894d', '#f2d675'], money: ['#7a5d00', '#c9a227', '#fff3c4'], health: ['#0b5d52', '#2fa37a', '#f2d675'] }[p.cat];
  const seed = p.id; let dots = '';
  for (let i = 0; i < 7; i++) dots += `<circle cx="${Math.round(hsh(seed + i) * 640)}" cy="${Math.round(hsh(seed + i + 50) * 360)}" r="${20 + Math.round(hsh(seed + i + 9) * 60)}" fill="#fff" opacity=".07"/>`;
  const ic = {
    dua: `<circle cx="320" cy="120" r="46" fill="${pal[2]}"/><circle cx="338" cy="110" r="42" fill="${pal[0]}"/>`,
    money: `<circle cx="320" cy="122" r="46" fill="${pal[2]}"/><text x="320" y="140" font-size="52" font-weight="800" text-anchor="middle" fill="${pal[0]}" font-family="Arial">₦</text>`,
    health: `<path d="M320 170c-60-36-62-84-24-92 18-3 24 8 24 8s6-11 24-8c38 8 36 56-24 92z" fill="${pal[2]}"/>`
  }[p.cat];
  const nm = (p.name || p.title || '').slice(0, 40); const w = nm.split(' '); let l1 = '', l2 = '';
  w.forEach(x => { if ((l1 + ' ' + x).length <= 20 && !l2) l1 += (l1 ? ' ' : '') + x; else l2 += (l2 ? ' ' : '') + x; });
  l2 = l2.slice(0, 22);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 360"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs><rect width="640" height="360" fill="url(#g)"/>${dots}${ic}<text x="320" y="262" font-size="34" font-weight="800" text-anchor="middle" fill="#fff" font-family="Georgia,serif">${esc(l1)}</text><text x="320" y="304" font-size="34" font-weight="800" text-anchor="middle" fill="${pal[2]}" font-family="Georgia,serif">${esc(l2)}</text></svg>`;
  return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
}
function card(p) {
  const u = aurl(p);
  return `<article class="card"><a href="${u}" tabindex="-1" aria-hidden="true"><img loading="lazy" width="640" height="360" src="${cover(p)}" alt="${esc(p.title)}"></a><div class="cb"><span class="tag t-${p.cat}">${CATS[p.cat].h}</span><h3><a href="${u}">${esc(p.title)}</a></h3><p class="m">${fmtDate(p.date)} &bull; ${p.read} min read</p><a class="more" href="${u}">Read More &rarr;</a></div></article>`;
}
const popular = idx.slice().sort((a, b) => pop(b) - pop(a)).slice(0, 6);
const counts = {}; idx.forEach(p => counts[p.cat] = (counts[p.cat] || 0) + 1);
function sidebar(extra) {
  return `<div class="adslot" data-pos="sidebar"></div>${extra || ''}<div class="box"><h2>Categories</h2><ul>${Object.keys(CATS).map(c => `<li><a href="${curl(c, 1)}">${CATS[c].h}</a> <span class="m">(${counts[c]})</span></li>`).join('')}</ul></div><div class="box"><h2>Popular Reads</h2><ul>${popular.map(p => `<li><a href="${aurl(p)}">${esc(p.title)}</a></li>`).join('')}</ul></div>`;
}
function nav() {
  return `<a href="${BASE}">Home</a>` + Object.keys(CATS).map(c => `<a href="${curl(c, 1)}">${CATS[c].h}</a>`).join('');
}
function page(o) {
  const url = abs(o.path);
  const ld = (o.ld || []).filter(Boolean).map(x => `<script type="application/ld+json">${JSON.stringify(x).replace(/</g, '\\u003c')}</script>`).join('\n');
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.desc)}">
${o.kw ? `<meta name="keywords" content="${esc(o.kw)}">\n` : ''}<meta name="robots" content="${o.noindex ? 'noindex,follow' : 'index,follow,max-image-preview:large'}">
<meta name="author" content="${NAME}">
<meta name="theme-color" content="#0b6b3a">
<link rel="canonical" href="${url}">
<meta property="og:type" content="${o.type || 'website'}">
<meta property="og:site_name" content="${NAME}">
<meta property="og:title" content="${esc(o.title)}">
<meta property="og:description" content="${esc(o.desc)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${ORIGIN}og.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="manifest" href="${BASE}manifest.json">
<link rel="icon" href="${BASE}icon-192.png">
<link rel="apple-touch-icon" href="${BASE}icon-192.png">
<link rel="stylesheet" href="${BASE}assets/style.css">
${ld}
</head>
<body${o.pid !== undefined ? ` data-pid="${o.pid}"` : ''}>
<header class="site"><div class="wrap">
<a class="logo" href="${BASE}"><span class="m">☪</span>${NAME}</a>
<nav class="top" aria-label="Main">${nav()}</nav></div></header>
<div class="adslot" data-pos="top"></div>
<main>
${o.body}
</main>
<footer class="site"><div class="wrap">
<div class="adslot" data-pos="footer"></div>
<p><b>${NAME}</b> &mdash; Daily Islamic life, halal money and health for Nigerians and Muslims worldwide.</p>
<p>Content is for education and reminder only. It is not medical, financial, legal advice or a fatwa. Consult qualified professionals and scholars for personal decisions.</p>
<p>&copy; ${new Date().getFullYear()} ${NAME} &middot; <a href="${BASE}about/">About</a> &middot; <a href="${BASE}contact/">Contact</a> &middot; <a href="${BASE}privacy/">Privacy</a> &middot; <a href="${BASE}disclaimer/">Disclaimer</a></p>
</div></footer>
<div id="customArea"></div>
<script>var CONFIG={"ads":[],"ga":"","code":""};</script>
<script src="${BASE}config.js"></script>
<script src="${BASE}assets/static.js" defer></script>
</body>
</html>
`;
}
function write(rel, text) {
  const f = path.join(ROOT, rel);
  fs.mkdirSync(path.dirname(f), { recursive: true });
  fs.writeFileSync(f, text);
}
function pager(c, cur, pages) {
  if (pages <= 1) return '';
  const L = (n, t, cls) => `<a class="pb ${cls || ''}" href="${curl(c, n)}">${t}</a>`;
  let h = '<nav class="pager" aria-label="Pagination">' + (cur > 1 ? L(cur - 1, '&larr; Previous') : '<span class="pb off">&larr; Previous</span>');
  const s = Math.max(1, cur - 2), e = Math.min(pages, cur + 2);
  if (s > 1) h += L(1, '1') + (s > 2 ? '<span class="pb off">…</span>' : '');
  for (let i = s; i <= e; i++) h += L(i, i, i === cur ? 'cur' : '');
  if (e < pages) h += (e < pages - 1 ? '<span class="pb off">…</span>' : '') + L(pages, pages);
  return h + (cur < pages ? L(cur + 1, 'Next &rarr;') : '<span class="pb off">Next &rarr;</span>') + '</nav>';
}

/* ---------- articles ---------- */
const byCat = {}; idx.forEach(p => (byCat[p.cat] = byCat[p.cat] || []).push(p));
let wordTotal = 0;
idx.forEach((p, i) => {
  const g = E.gen(p); wordTotal += g.words;
  const u = abs(aurl(p));
  const html = g.html.replace('<!--AD-->', '<div class="adslot" data-pos="article"></div>');
  const list = byCat[p.cat], pos = list.indexOf(p);
  const same = list.filter(x => x.subj === p.subj && x !== p).slice(0, 3);
  const rel = same.slice();
  for (let k = 1; rel.length < 6 && k < 40; k++) {
    const x = list[(pos + k * 7) % list.length];
    if (x !== p && !rel.includes(x) && x.subj !== p.subj) rel.push(x);
  }
  const prev = idx[i + 1], next = idx[i - 1];
  const ld1 = { '@context': 'https://schema.org', '@type': 'Article', headline: p.title, description: p.desc, datePublished: p.date, dateModified: p.date, author: { '@type': 'Organization', name: NAME }, publisher: { '@type': 'Organization', name: NAME, logo: { '@type': 'ImageObject', url: ORIGIN + 'icon-512.png' } }, mainEntityOfPage: u, image: ORIGIN + 'og.png', keywords: p.kw, inLanguage: 'en' };
  const ld2 = g.faq.length ? { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: g.faq.map(q => ({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } })) } : null;
  const ld3 = { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [{ '@type': 'ListItem', position: 1, name: 'Home', item: ORIGIN }, { '@type': 'ListItem', position: 2, name: CATS[p.cat].n, item: abs(curl(p.cat, 1)) }, { '@type': 'ListItem', position: 3, name: p.title, item: u }] };
  const wa = 'https://wa.me/?text=' + encodeURIComponent(p.title + ' ' + u);
  const body = `<div class="wrap layout"><article class="post"><nav class="crumbs" aria-label="Breadcrumb"><a href="${BASE}">Home</a> &rsaquo; <a href="${curl(p.cat, 1)}">${CATS[p.cat].h}</a></nav><span class="tag t-${p.cat}">${CATS[p.cat].h}</span><h1>${esc(p.title)}</h1><p class="m">By ${NAME} Editorial &bull; ${fmtDate(p.date)} &bull; ${p.read} min read</p><img class="cover" width="640" height="360" src="${cover(p)}" alt="${esc(p.title)}"><div class="content">${html}</div>
<div class="share"><a class="btn" target="_blank" rel="noopener" href="${wa}">Share on WhatsApp</a><button class="btn gold" id="cp" data-url="${u}">Copy link</button></div>
<div class="adslot" data-pos="middle"></div>
<div class="pn">${prev ? `<a href="${aurl(prev)}">&larr; ${esc(prev.title)}</a>` : '<span></span>'}${next ? `<a href="${aurl(next)}">${esc(next.title)} &rarr;</a>` : '<span></span>'}</div>
<section class="rel"><h2>Related Articles</h2><div class="grid">${rel.map(card).join('')}</div></section></article><aside>${sidebar()}</aside></div>`;
  write('articles/' + p.slug + '/index.html', page({ path: aurl(p), title: p.title + ' | ' + NAME, desc: p.desc, kw: p.kw, type: 'article', ld: [ld1, ld2, ld3], body, pid: p.id }));
});

/* ---------- category pages ---------- */
const catPaths = [];
Object.keys(CATS).forEach(c => {
  const list = byCat[c], pages = Math.ceil(list.length / PER);
  for (let n = 1; n <= pages; n++) {
    const body = `<div class="wrap layout"><section><nav class="crumbs" aria-label="Breadcrumb"><a href="${BASE}">Home</a> &rsaquo; ${CATS[c].h}</nav><h1>${CATS[c].h}${n > 1 ? ' &ndash; Page ' + n : ''}</h1><p>${CATS[c].d}</p><div class="chips"><a class="chip" href="${BASE}">All</a>${Object.keys(CATS).map(k => `<a class="chip ${k === c ? 'on' : ''}" href="${curl(k, 1)}">${CATS[k].h}</a>`).join('')}<span class="rc">${list.length} articles</span></div><div class="grid">${list.slice((n - 1) * PER, n * PER).map(card).join('')}</div>${pager(c, n, pages)}</section><aside>${sidebar()}</aside></div>`;
    const t = CATS[c].n + ' Articles' + (n > 1 ? ' - Page ' + n : '') + ' | ' + NAME;
    const ld = { '@context': 'https://schema.org', '@type': 'CollectionPage', name: CATS[c].n, description: CATS[c].d, url: abs(curl(c, n)) };
    write('category/' + c + '/' + (n > 1 ? 'page/' + n + '/' : '') + 'index.html', page({ path: curl(c, n), title: t, desc: CATS[c].d.slice(0, 155), ld: [ld], body }));
    catPaths.push(curl(c, n));
  }
});

/* ---------- trust pages ---------- */
const info = {
  about: ['About ' + NAME, `${NAME} is a free daily-habit website for Nigerian Muslims and Muslims worldwide. Every day you can find a dua with its Arabic text, transliteration and meaning, a halal money idea and a simple health habit.`,
    `<h2>Our purpose</h2><p>We want it to be easy to remember Allah during an ordinary day, to earn a clean income, and to look after the body that Allah has entrusted to us. The site has three sections: <a href="${curl('dua', 1)}">Daily Dua &amp; Prayer</a>, <a href="${curl('money', 1)}">Halal Money</a> and <a href="${curl('health', 1)}">Daily Health</a>.</p><h2>How the articles are written</h2><p>The articles are general educational guides prepared by the ${NAME} editorial team. Duas are cited to the Quran or to well-known hadith collections such as Sahih al-Bukhari, Sahih Muslim, Sunan Abi Dawud and Jami' at-Tirmidhi, so that readers can check them. Money and health articles are general guidance written with Nigerian realities in mind.</p><h2>What we are not</h2><p>We are not a fatwa council, a financial adviser or a medical provider. Please read our <a href="${BASE}disclaimer/">disclaimer</a>. If you notice an error, a wrong reference or a wording that needs correcting, please tell us through the <a href="${BASE}contact/">contact page</a> and we will review it.</p>`],
  contact: ['Contact ' + NAME, `Send corrections, suggestions or questions about ${NAME}.`,
    `<h2>Corrections and suggestions</h2><p>We welcome corrections to a dua, a source, a spelling or any other detail, and suggestions for topics you would like us to cover.</p><p>The easiest way to reach us right now is to open an issue on our public page: <a href="${ISSUES}" rel="noopener">${ISSUES.replace('https://', '')}</a>. Please include the link to the article and a short description of what should change.</p><h2>Advertising and partnerships</h2><p>For halal advertising or partnership enquiries, use the same link and mark your message clearly. We only work with products and services that are permissible in Islam.</p>`],
  privacy: ['Privacy Policy', `How ${NAME} handles visitor information, cookies, analytics and advertising.`,
    `<h2>Information we collect</h2><p>${NAME} does not ask you to create an account and does not collect your name, email or phone number. Your browser may store small items such as your reading streak and which articles you have opened, on your own device only.</p><h2>Analytics and advertising</h2><p>We may use Google Analytics to understand how many people visit the site and which pages are popular. We may show advertisements, including Google AdSense. These services can use cookies or similar technologies to measure visits and show ads. You can control cookies in your browser settings, and you can learn more about how Google uses data at policies.google.com/technologies/partner-sites.</p><h2>Third-party links</h2><p>Some pages link to other websites, for example WhatsApp for sharing. We are not responsible for the privacy practices of other sites.</p><h2>Changes</h2><p>We may update this policy from time to time. The current version is always on this page.</p><h2>Contact</h2><p>Questions about this policy can be sent through our <a href="${BASE}contact/">contact page</a>.</p>`],
  disclaimer: ['Disclaimer', `${NAME} content is for education and reminder only and is not religious rulings, medical advice or financial advice.`,
    `<h2>Religious content</h2><p>Articles about dua and worship are general reminders. They are not fatwas. For detailed rulings about your personal situation, ask a qualified and trusted scholar.</p><h2>Health content</h2><p>Health articles are general wellness information and are not medical advice, diagnosis or treatment. Speak to a doctor or qualified health professional before changing your diet, exercise or medication, especially if you are pregnant, have a medical condition or take medicine.</p><h2>Money content</h2><p>Halal money articles are general educational guidance and are not financial, investment, tax or legal advice. Business and investment carry risk and you may lose money. Verify details locally and speak to a qualified professional before committing money.</p><h2>Accuracy</h2><p>We try to be accurate and to cite sources, but we can make mistakes. Please <a href="${BASE}contact/">tell us</a> if you find one.</p>`]
};
Object.keys(info).forEach(k => {
  const [t, d, b] = info[k];
  write(k + '/index.html', page({ path: BASE + k + '/', title: t + ' | ' + NAME, desc: d, body: `<div class="wrap" style="max-width:820px;margin:26px auto"><article class="post"><nav class="crumbs"><a href="${BASE}">Home</a> &rsaquo; ${esc(t)}</nav><h1>${esc(t)}</h1><div class="content">${b}</div></article></div>` }));
});
write('404.html', page({ path: BASE + '404.html', title: 'Page not found | ' + NAME, desc: 'This page could not be found.', noindex: true, body: `<div class="wrap" style="max-width:720px;margin:40px auto;text-align:center"><h1>Page not found</h1><p>The page you want may have moved. Try one of the sections below.</p><p>${Object.keys(CATS).map(c => `<a class="chip" href="${curl(c, 1)}">${CATS[c].h}</a>`).join(' ')}</p><p><a class="btn" href="${BASE}">Go to the home page</a></p></div>` }));

/* ---------- assets ---------- */
write('assets/style.css', css.trim() + `\n.post h1+.m{margin-top:0}.crumbs a{color:var(--g)}main>.wrap>section>h1{color:var(--gd);margin:8px 0}\n`);
write('assets/static.js', `/* Barakah Daily: ads, analytics, custom code and view counter for the static pages */
(function(){
var C=window.CONFIG||{};
function run(el,html){el.innerHTML=html;var s=el.querySelectorAll('script');for(var i=0;i<s.length;i++){var n=document.createElement('script');for(var j=0;j<s[i].attributes.length;j++){n.setAttribute(s[i].attributes[j].name,s[i].attributes[j].value)}n.text=s[i].textContent;s[i].parentNode.replaceChild(n,s[i])}}
function head(html){var t=document.createElement('template');t.innerHTML=html;var k=t.content.childNodes;for(var i=0;i<k.length;i++){var c=k[i];if(c.nodeType!==1)continue;var n=c;if(c.tagName==='SCRIPT'){n=document.createElement('script');for(var j=0;j<c.attributes.length;j++){n.setAttribute(c.attributes[j].name,c.attributes[j].value)}n.text=c.textContent}document.head.appendChild(n)}}
var slots=document.querySelectorAll('.adslot[data-pos]');
for(var i=0;i<slots.length;i++){var el=slots[i],h=(C.ads||[]).filter(function(a){return a.on!==false&&a.pos===el.getAttribute('data-pos')&&a.code}).map(function(a){return a.code}).join('\\n');if(h)run(el,h);else el.style.display='none'}
if(C.ga)head(C.ga);
var cc=document.getElementById('customArea');if(C.code&&cc)run(cc,C.code);
try{var id=document.body.getAttribute('data-pid');if(id&&!sessionStorage.getItem('bd_v'+id)){var V=JSON.parse(localStorage.getItem('bd_views')||'{}');V[id]=(V[id]||0)+1;localStorage.setItem('bd_views',JSON.stringify(V));sessionStorage.setItem('bd_v'+id,'1')}}catch(e){}
var cp=document.getElementById('cp');if(cp)cp.onclick=function(){var u=cp.getAttribute('data-url');try{navigator.clipboard.writeText(u);cp.textContent='Copied \\u2713'}catch(e){prompt('Copy this link',u)}};
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('${BASE}sw.js').catch(function(){})})}
})();
`);

/* ---------- sitemap + robots ---------- */
const urls = [[ORIGIN, BASE_DATE, 'daily', '1.0']]
  .concat(catPaths.map(p => [abs(p), BASE_DATE, 'daily', '0.8']))
  .concat(Object.keys(info).map(k => [abs(BASE + k + '/'), BASE_DATE, 'yearly', '0.3']))
  .concat(idx.map(p => [abs(aurl(p)), p.date, 'monthly', '0.7']));
write('sitemap.xml', '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + urls.map(u => `<url><loc>${u[0]}</loc><lastmod>${u[1]}</lastmod><changefreq>${u[2]}</changefreq><priority>${u[3]}</priority></url>`).join('\n') + '\n</urlset>\n');
write('robots.txt', `User-agent: *\nAllow: /\nDisallow: /?admin=1\nSitemap: ${ORIGIN}sitemap.xml\n`);

/* ---------- crawlable block in index.html ---------- */
const ssr = `<!--SSR--><div class="wrap" style="padding-top:20px"><h1>Your Daily Dua, Reminder &amp; Halal Money Tip</h1><p>Daily duas, halal ways to earn and simple health habits for Nigerian Muslims and Muslims worldwide.</p><div class="chips">${Object.keys(CATS).map(c => `<a class="chip" href="${curl(c, 1)}">${CATS[c].h}</a>`).join('')}</div><div class="grid">${idx.slice(0, PER).map(card).join('')}</div><p><a href="${curl('dua', 1)}">Browse all duas</a> &middot; <a href="${curl('money', 1)}">Browse halal money guides</a> &middot; <a href="${curl('health', 1)}">Browse health tips</a></p></div><!--/SSR-->`;
let out = src.replace(/<!--SSR-->[\s\S]*?<!--\/SSR-->/, () => ssr);
if (out === src && !src.includes(ssr)) throw new Error('SSR markers not found in index.html');
fs.writeFileSync(path.join(ROOT, 'index.html'), out);

console.log('articles', idx.length, 'avg words', Math.round(wordTotal / idx.length), 'sitemap urls', urls.length, 'category pages', catPaths.length);
