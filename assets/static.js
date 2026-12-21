/* Barakah Daily: ads, analytics, custom code and view counter for the static pages */
(function(){
var C=window.CONFIG||{};
function run(el,html){el.innerHTML=html;var s=el.querySelectorAll('script');for(var i=0;i<s.length;i++){var n=document.createElement('script');for(var j=0;j<s[i].attributes.length;j++){n.setAttribute(s[i].attributes[j].name,s[i].attributes[j].value)}n.text=s[i].textContent;s[i].parentNode.replaceChild(n,s[i])}}
function head(html){var t=document.createElement('template');t.innerHTML=html;var k=t.content.childNodes;for(var i=0;i<k.length;i++){var c=k[i];if(c.nodeType!==1)continue;var n=c;if(c.tagName==='SCRIPT'){n=document.createElement('script');for(var j=0;j<c.attributes.length;j++){n.setAttribute(c.attributes[j].name,c.attributes[j].value)}n.text=c.textContent}document.head.appendChild(n)}}
var slots=document.querySelectorAll('.adslot[data-pos]');
for(var i=0;i<slots.length;i++){var el=slots[i],h=(C.ads||[]).filter(function(a){return a.on!==false&&a.pos===el.getAttribute('data-pos')&&a.code}).map(function(a){return a.code}).join('\n');if(h)run(el,h);else el.style.display='none'}
if(C.ga)head(C.ga);
var cc=document.getElementById('customArea');if(C.code&&cc)run(cc,C.code);
try{var id=document.body.getAttribute('data-pid');if(id&&!sessionStorage.getItem('bd_v'+id)){var V=JSON.parse(localStorage.getItem('bd_views')||'{}');V[id]=(V[id]||0)+1;localStorage.setItem('bd_views',JSON.stringify(V));sessionStorage.setItem('bd_v'+id,'1')}}catch(e){}
var cp=document.getElementById('cp');if(cp)cp.onclick=function(){var u=cp.getAttribute('data-url');try{navigator.clipboard.writeText(u);cp.textContent='Copied \u2713'}catch(e){prompt('Copy this link',u)}};
if('serviceWorker' in navigator&&location.protocol==='https:'){window.addEventListener('load',function(){navigator.serviceWorker.register('/barakah-daily/sw.js').catch(function(){})})}
})();
