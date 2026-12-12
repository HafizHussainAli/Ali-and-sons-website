/* Ali & Sons Distributors - shared: order cart, WhatsApp order, contact links, effects */

/* ===== EDIT HERE ===== */
const PHONE_INTL="923367435566";      // WhatsApp format: country code + number, no + or spaces
const PHONE_SHOW="+92 336 7435566";
const SHOP="Ali & Sons Distributors";
/* ===================== */
const $=id=>document.getElementById(id), fmt=n=>"Rs "+n.toLocaleString("en-PK");
let cart=[];/* Ali & Sons Distributors - shared: order cart, WhatsApp order, contact links, effects */

/* ===== EDIT HERE ===== */
const PHONE_INTL="923367435566";      // WhatsApp format: country code + number, no + or spaces
const PHONE_SHOW="+92 336 7435566";
const SHOP="Ali & Sons Distributors";
/* ===================== */
const $=id=>document.getElementById(id), fmt=n=>"Rs "+n.toLocaleString("en-PK");
let cart=[];
try{cart=JSON.parse(localStorage.getItem("ascart")||"[]")}catch(e){}
const save=()=>{try{localStorage.setItem("ascart",JSON.stringify(cart))}catch(e){}};
const wa=t=>"https://wa.me/"+PHONE_INTL+(t?"?text="+encodeURIComponent(t):"");

/* contact links */
["callTop","callB"].forEach(i=>{const e=$(i);if(e)e.href="tel:+"+PHONE_INTL});
["waTop","waHero","waB","fab"].forEach(i=>{const e=$(i);if(e)e.href=wa("Assalam o Alaikum, I would like to enquire about wholesale rates.")});
if($("ph"))$("ph").textContent=PHONE_SHOW;

/* order panel (added to every page) */
document.body.insertAdjacentHTML("beforeend",`
<div class="ov" id="ov" onclick="closeCart()"></div>
<aside id="cartp" aria-label="Your order">
  <header><b style="font-size:1.2rem">Your order</b><button class="nw" id="nw" type="button" onclick="newOrder()">New order</button><button onclick="closeCart()" aria-label="Close">&times;</button></header>
  <div id="items"></div>
  <form id="f" onsubmit="send(event)">
    <div class="tot"><span>Estimated total</span><span id="tot">Rs 0</span></div>
    <div class="note" id="tbc"></div>
    <input id="nm" placeholder="Your name / shop name" required>
    <input id="ph2" type="tel" placeholder="Your phone number" required>
    <input id="ad" placeholder="City and delivery address" required>
    <textarea id="nt" rows="2" placeholder="Notes (optional)"></textarea>
    <a class="btn wa big" id="sendwa" href="#" target="_blank" rel="noopener" style="justify-content:center"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Send order on WhatsApp</a>
    <button class="btn line" id="copyo" type="button" style="justify-content:center">Copy order text</button>
    <div class="note" id="msg" role="status"></div>
  </form>
</aside>`);

/* missing picture -> show a grain icon instead of a broken image */
document.addEventListener("error",e=>{
  const i=e.target;
  if(i.tagName==="IMG"&&i.classList.contains("ph")){i.parentNode.classList.add("x");i.replaceWith(document.createTextNode("\u{1F33E}"))}
},true);

function addToCart(name,size,price,qty){
  const k=name+"|"+size,e=cart.find(c=>c.k===k);
  e?e.q+=qty:cart.push({k,n:name,s:size,p:price,q:qty});
  save();render();$("cnt").animate([{transform:"scale(1.5)"},{transform:"scale(1)"}],200);
}
function render(){
  $("cnt").textContent=cart.reduce((a,c)=>a+c.q,0);
  $("items").innerHTML=cart.length?cart.map((c,i)=>`<div class="it"><b>${c.n}</b><span>${c.p!=null?fmt(c.p*c.q):"TBC"}</span>
  <span class="note">${c.s} &middot; ${c.p!=null?fmt(c.p)+" each":"price to be confirmed"}</span><span></span>
  <div class="q"><button onclick="chg(${i},-1)" aria-label="Less">&minus;</button><span>${c.q}</span><button onclick="chg(${i},1)" aria-label="More">+</button><button class="rm" onclick="chg(${i},-999)">Remove</button></div></div>`).join(""):`<p class="empty">Your order is empty.<br>Add products to begin.</p>`;
  const t=cart.reduce((a,c)=>a+(c.p!=null?c.p*c.q:0),0),u=cart.filter(c=>c.p==null).length;
  $("tot").textContent=fmt(t);$("tbc").textContent=u?u+" item(s) have prices to be confirmed and are not in this total.":"";
}
function chg(i,d){cart[i].q+=d;if(cart[i].q<1)cart.splice(i,1);save();render()}
function openCart(){$("cartp").classList.add("on");$("ov").classList.add("on")}
function closeCart(){$("cartp").classList.remove("on");$("ov").classList.remove("on")}
function buildMsg(){
  let m=`*New Order - ${SHOP}*\n\nName: ${$("nm").value}\nPhone: ${$("ph2").value}\nAddress: ${$("ad").value}\n\n*Items*\n`;
  cart.forEach((c,i)=>{m+=`${i+1}. ${c.n} (${c.s}) x ${c.q}${c.p!=null?" = "+fmt(c.p*c.q):" - price TBC"}\n`});
  m+=`\n*Estimated total: ${$("tot").textContent}*`;
  if($("tbc").textContent)m+=`\n(${$("tbc").textContent})`;
  if($("nt").value)m+=`\n\nNotes: ${$("nt").value}`;
  return m;
}
function say(t){$("msg").textContent=t}
function orderOk(){
  if(!cart.length){say("Please add at least one item first.");return false}
  if(!$("f").checkValidity()){$("f").reportValidity();say("Please fill in your name, phone and address.");return false}
  say("");return true;
}
let nwT;
function newOrder(){
  const b=$("nw");
  if(!cart.length){say("Your order is already empty.");return}
  if(b.dataset.arm){clearTimeout(nwT);delete b.dataset.arm;b.textContent="New order";cart=[];save();render();$("nt").value="";say("Order cleared. Ready for a new order.");return}
  b.dataset.arm=1;b.textContent="Tap again to clear";
  nwT=setTimeout(()=>{delete b.dataset.arm;b.textContent="New order"},3000);
}
function send(e){e.preventDefault();$("sendwa").click()}
$("sendwa").addEventListener("click",e=>{
  if(!orderOk()){e.preventDefault();return}
  e.currentTarget.href=wa(buildMsg());
});
$("copyo").onclick=async()=>{
  if(!orderOk())return;
  const t=buildMsg();
  try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();try{document.execCommand("copy")}catch(__){}a.remove()}
  say("Order copied. Paste it in a WhatsApp chat with "+PHONE_SHOW+".");
};
render();

/* ---------- effects ---------- */
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -4% 0px"});
function reveal(){if(RM)return;document.querySelectorAll(".card,.tile,.cols>div,.h,.contact>*,.wc,.step,.stat,.pnl,.abfig,.abtxt p,.cband").forEach((el,i)=>{if(!el.classList.contains("rv")){el.classList.add("rv");el.style.setProperty("--d",(i%6)*70+"ms");io.observe(el)}})}
const sp=document.createElement("div");sp.id="sp";document.body.append(sp);
addEventListener("scroll",()=>{sp.style.transform="scaleX("+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+")"},{passive:true});
const tz=document.createElement("div");tz.id="toast";document.body.append(tz);let tt;
function toast(m){tz.textContent=m;tz.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>tz.classList.remove("on"),1800)}
const _add=window.addToCart;window.addToCart=(n,s,p,q)=>{_add(n,s,p,q);toast("\u2713 Added: "+n)};
reveal();

document.querySelectorAll(".phn").forEach(e=>e.textContent=PHONE_SHOW);

/* FAQ accordion + question links */
document.querySelectorAll(".qa .q").forEach(b=>b.onclick=()=>{const o=b.parentNode.classList.toggle("open");b.setAttribute("aria-expanded",o)});
document.querySelectorAll(".wal").forEach(a=>a.href=wa("Assalam o Alaikum, I have a question."));

/* footer: shop name letter effect + phone/call links */
document.querySelectorAll(".tel").forEach(a=>a.href="tel:+"+PHONE_INTL);
document.querySelectorAll(".fbrand span").forEach(sp=>{const t=sp.textContent;sp.textContent="";let k=0;[...t].forEach(ch=>{const e=document.createElement("em");e.textContent=ch===" "?"\u00a0":ch;e.style.setProperty("--i",k++);sp.append(e)})});
const fb=document.querySelector(".fbrand");
if(fb){if(RM)fb.classList.add("in");else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){fb.classList.add("in");o.disconnect()}},{threshold:.25}).observe(fb)}

/* count-up numbers (About page) */
document.querySelectorAll("[data-count]").forEach(el=>{
  if(RM)return;
  const to=+el.dataset.count,suf=el.dataset.suf||"";el.textContent="0"+suf;
  new IntersectionObserver((es,o)=>{if(!es[0].isIntersecting)return;o.disconnect();const t0=performance.now();
    (function f(t){const k=Math.min(1,(t-t0)/1500),e=1-Math.pow(1-k,3);el.textContent=Math.round(to*e)+suf;if(k<1)requestAnimationFrame(f)})(t0)},{threshold:.6}).observe(el);
});

try{cart=JSON.parse(localStorage.getItem("ascart")||"[]")}catch(e){}
const save=()=>{try{localStorage.setItem("ascart",JSON.stringify(cart))}catch(e){}};
const wa=t=>"https://wa.me/"+PHONE_INTL+(t?"?text="+encodeURIComponent(t):"");

/* contact links */
["callTop","callB"].forEach(i=>{const e=$(i);if(e)e.href="tel:+"+PHONE_INTL});
["waTop","waHero","waB","fab"].forEach(i=>{const e=$(i);if(e)e.href=wa("Assalam o Alaikum, I would like to enquire about wholesale rates.")});
if($("ph"))$("ph").textContent=PHONE_SHOW;

/* order panel (added to every page) */
document.body.insertAdjacentHTML("beforeend",`
<div class="ov" id="ov" onclick="closeCart()"></div>
<aside id="cartp" aria-label="Your order">
  <header><b style="font-size:1.2rem">Your order</b><button class="nw" id="nw" type="button" onclick="newOrder()">New order</button><button onclick="closeCart()" aria-label="Close">&times;</button></header>
  <div id="items"></div>
  <form id="f" onsubmit="send(event)">
    <div class="tot"><span>Estimated total</span><span id="tot">Rs 0</span></div>
    <div class="note" id="tbc"></div>
    <input id="nm" placeholder="Your name / shop name" required>
    <input id="ph2" type="tel" placeholder="Your phone number" required>
    <input id="ad" placeholder="City and delivery address" required>
    <textarea id="nt" rows="2" placeholder="Notes (optional)"></textarea>
    <a class="btn wa big" id="sendwa" href="#" target="_blank" rel="noopener" style="justify-content:center"><svg class="ic" aria-hidden="true"><use href="#i-wa"/></svg> Send order on WhatsApp</a>
    <button class="btn line" id="copyo" type="button" style="justify-content:center">Copy order text</button>
    <div class="note" id="msg" role="status"></div>
  </form>
</aside>`);

/* missing picture -> show a grain icon instead of a broken image */
document.addEventListener("error",e=>{
  const i=e.target;
  if(i.tagName==="IMG"&&i.classList.contains("ph")){i.parentNode.classList.add("x");i.replaceWith(document.createTextNode("\u{1F33E}"))}
},true);

function addToCart(name,size,price,qty){
  const k=name+"|"+size,e=cart.find(c=>c.k===k);
  e?e.q+=qty:cart.push({k,n:name,s:size,p:price,q:qty});
  save();render();$("cnt").animate([{transform:"scale(1.5)"},{transform:"scale(1)"}],200);
}
function render(){
  $("cnt").textContent=cart.reduce((a,c)=>a+c.q,0);
  $("items").innerHTML=cart.length?cart.map((c,i)=>`<div class="it"><b>${c.n}</b><span>${c.p!=null?fmt(c.p*c.q):"TBC"}</span>
  <span class="note">${c.s} &middot; ${c.p!=null?fmt(c.p)+" each":"price to be confirmed"}</span><span></span>
  <div class="q"><button onclick="chg(${i},-1)" aria-label="Less">&minus;</button><span>${c.q}</span><button onclick="chg(${i},1)" aria-label="More">+</button><button class="rm" onclick="chg(${i},-999)">Remove</button></div></div>`).join(""):`<p class="empty">Your order is empty.<br>Add products to begin.</p>`;
  const t=cart.reduce((a,c)=>a+(c.p!=null?c.p*c.q:0),0),u=cart.filter(c=>c.p==null).length;
  $("tot").textContent=fmt(t);$("tbc").textContent=u?u+" item(s) have prices to be confirmed and are not in this total.":"";
}
function chg(i,d){cart[i].q+=d;if(cart[i].q<1)cart.splice(i,1);save();render()}
function openCart(){$("cartp").classList.add("on");$("ov").classList.add("on")}
function closeCart(){$("cartp").classList.remove("on");$("ov").classList.remove("on")}
function buildMsg(){
  let m=`*New Order - ${SHOP}*\n\nName: ${$("nm").value}\nPhone: ${$("ph2").value}\nAddress: ${$("ad").value}\n\n*Items*\n`;
  cart.forEach((c,i)=>{m+=`${i+1}. ${c.n} (${c.s}) x ${c.q}${c.p!=null?" = "+fmt(c.p*c.q):" - price TBC"}\n`});
  m+=`\n*Estimated total: ${$("tot").textContent}*`;
  if($("tbc").textContent)m+=`\n(${$("tbc").textContent})`;
  if($("nt").value)m+=`\n\nNotes: ${$("nt").value}`;
  return m;
}
function say(t){$("msg").textContent=t}
function orderOk(){
  if(!cart.length){say("Please add at least one item first.");return false}
  if(!$("f").checkValidity()){$("f").reportValidity();say("Please fill in your name, phone and address.");return false}
  say("");return true;
}
let nwT;
function newOrder(){
  const b=$("nw");
  if(!cart.length){say("Your order is already empty.");return}
  if(b.dataset.arm){clearTimeout(nwT);delete b.dataset.arm;b.textContent="New order";cart=[];save();render();$("nt").value="";say("Order cleared. Ready for a new order.");return}
  b.dataset.arm=1;b.textContent="Tap again to clear";
  nwT=setTimeout(()=>{delete b.dataset.arm;b.textContent="New order"},3000);
}
function send(e){e.preventDefault();$("sendwa").click()}
$("sendwa").addEventListener("click",e=>{
  if(!orderOk()){e.preventDefault();return}
  e.currentTarget.href=wa(buildMsg());
});
$("copyo").onclick=async()=>{
  if(!orderOk())return;
  const t=buildMsg();
  try{await navigator.clipboard.writeText(t)}catch(_){const a=document.createElement("textarea");a.value=t;document.body.append(a);a.select();try{document.execCommand("copy")}catch(__){}a.remove()}
  say("Order copied. Paste it in a WhatsApp chat with "+PHONE_SHOW+".");
};
render();

/* ---------- effects ---------- */
const RM=matchMedia("(prefers-reduced-motion:reduce)").matches;
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}}),{threshold:.1,rootMargin:"0px 0px -4% 0px"});
function reveal(){if(RM)return;document.querySelectorAll(".card,.tile,.cols>div,.h,.contact>*").forEach((el,i)=>{if(!el.classList.contains("rv")){el.classList.add("rv");el.style.setProperty("--d",(i%6)*70+"ms");io.observe(el)}})}
const sp=document.createElement("div");sp.id="sp";document.body.append(sp);
addEventListener("scroll",()=>{sp.style.transform="scaleX("+scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight)+")"},{passive:true});
const tz=document.createElement("div");tz.id="toast";document.body.append(tz);let tt;
function toast(m){tz.textContent=m;tz.classList.add("on");clearTimeout(tt);tt=setTimeout(()=>tz.classList.remove("on"),1800)}
const _add=window.addToCart;window.addToCart=(n,s,p,q)=>{_add(n,s,p,q);toast("\u2713 Added: "+n)};
reveal();

document.querySelectorAll(".phn").forEach(e=>e.textContent=PHONE_SHOW);

/* FAQ accordion + question links */
document.querySelectorAll(".qa .q").forEach(b=>b.onclick=()=>{const o=b.parentNode.classList.toggle("open");b.setAttribute("aria-expanded",o)});
document.querySelectorAll(".wal").forEach(a=>a.href=wa("Assalam o Alaikum, I have a question."));

/* footer: shop name letter effect + phone/call links */
document.querySelectorAll(".tel").forEach(a=>a.href="tel:+"+PHONE_INTL);
document.querySelectorAll(".fbrand span").forEach(sp=>{const t=sp.textContent;sp.textContent="";let k=0;[...t].forEach(ch=>{const e=document.createElement("em");e.textContent=ch===" "?"\u00a0":ch;e.style.setProperty("--i",k++);sp.append(e)})});
const fb=document.querySelector(".fbrand");
if(fb){if(RM)fb.classList.add("in");else new IntersectionObserver((es,o)=>{if(es[0].isIntersecting){fb.classList.add("in");o.disconnect()}},{threshold:.25}).observe(fb)}
