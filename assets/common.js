/* Shared by the storefront and the super admin: catalogue lists, product drawings and formatting helpers. */
"use strict";
const $ = id => document.getElementById(id);

const CATS = [["bouquet","Bouquets"],["box","Flower boxes"],["choco","Chocolate bouquets"],["mini","Single stems"],["pots","Potted flowers"],["key","Keychains & charms"],["hair","Hair accessories"],["jewel","Gajray & jewellery"],["decor","Home & car decor"],["hamper","Gift hampers"]];
const CATN = Object.fromEntries(CATS);
const OCCS = [["birthday","Birthday"],["eid","Eid"],["shaadi","Weddings & mehndi"],["anniversary","Anniversary"],["graduation","Graduation"],["love","For someone special"]];
const OCCN = Object.fromEntries(OCCS);
/* The menu: in the admin the owner can add, rename, reorder and hide categories and occasions (shop.json cats/occs).
   The shared lists above are the starting set; applyMenu refills them from the shop data once it has loaded. */
const DEFAULT_CATS = CATS.map(x => x.slice()), DEFAULT_OCCS = OCCS.map(x => x.slice());
const menuOf = (S, kind) => { const src = S[kind]; return Array.isArray(src) && src.length ? src.filter(x => x && x.k && x.l) : (kind === "cats" ? DEFAULT_CATS : DEFAULT_OCCS).map(([k, l]) => ({k, l})) };
function applyMenu(S, withHidden) {
  [[CATS, CATN, "cats"], [OCCS, OCCN, "occs"]].forEach(([arr, names, kind]) => {
    arr.length = 0; for (const k in names) delete names[k];
    menuOf(S, kind).forEach(x => { names[x.k] = x.l; if (withHidden || !x.hidden) arr.push([x.k, x.l]) });
  });
}

/* Every section the shop data can hold, so a missing one never breaks a page. */
const SHOP_DEFAULTS = {shop:{name:"Shop",city:"",wa:"",delLocal:0,freeAbove:0,advancePct:50},reg:{},social:{},pay:{},slides:[],promo:{},about:{},policies:{},addons:[],reviews:[],gallery:[],products:[]};
function normalizeShop(S){
  S = S && typeof S === "object" ? S : {};
  for (const k in SHOP_DEFAULTS) if (S[k] == null) S[k] = JSON.parse(JSON.stringify(SHOP_DEFAULTS[k]));
  return S;
}

/* ---------- drawings (for anything without a photo) ---------- */
function shade(hex,amt){if(!/^#[0-9a-f]{6}$/i.test(hex))return hex;const n=parseInt(hex.slice(1),16);let r=(n>>16)+amt,g=((n>>8)&255)+amt,b=(n&255)+amt;
  r=Math.max(0,Math.min(255,r));g=Math.max(0,Math.min(255,g));b=Math.max(0,Math.min(255,b));return "#"+((1<<24)|(r<<16)|(g<<8)|b).toString(16).slice(1)}
function head(shape,x,y,s,c,center){
  const d=shade(c,-35);
  if(shape==="tulip")return `<g transform="translate(${x} ${y}) scale(${s})"><path d="M-11 -2 C-12 -16 -6 -22 -5 -22 L0 -12 L5 -22 C6 -22 12 -16 11 -2 C9 9 -9 9 -11 -2Z" fill="${c}" stroke="${d}" stroke-width="1.4"/><path d="M0 -12 L0 6" stroke="${d}" stroke-width="1.2"/></g>`;
  if(shape==="rose")return `<g transform="translate(${x} ${y}) scale(${s})"><circle r="12" fill="${c}"/><path d="M-8 0 A8 8 0 1 1 6 -5 M-4 1 A4.5 4.5 0 1 1 3 -2 M-1 0 A1.5 1.5 0 1 1 0 -1" fill="none" stroke="${d}" stroke-width="1.6" stroke-linecap="round"/></g>`;
  const n=shape==="sun"?14:9, pr=shape==="sun"?[5,11]:[4.5,10], cc=center||(shape==="sun"?"#6B3F1D":"#F7D154");
  let p="";for(let i=0;i<n;i++)p+=`<ellipse cx="0" cy="-${pr[1]}" rx="${pr[0]}" ry="${pr[1]}" transform="rotate(${i*360/n})" fill="${c}" stroke="${d}" stroke-width="1"/>`;
  return `<g transform="translate(${x} ${y}) scale(${s})">${p}<circle r="${shape==="sun"?7:5}" fill="${cc}"/></g>`;
}
const stem="var(--stem)";
function bouquetSVG(a){
  const n=a.colors.length, base={x:100,y:178};
  const pos=[];const rows=n<=1?[1]:n<=3?[n]:n<=5?[2,3]:n<=7?[3,4]:n<=9?[2,3,4]:[3,4,5];
  let k=0;rows.forEach((cnt,ri)=>{const y=40+ri*26+(rows.length===1?20:0);const w=(cnt-1)*30;for(let i=0;i<cnt&&k<n;i++,k++)pos.push({x:100-w/2+i*30+(ri%2?0:4),y})});
  let stems="",heads="";
  pos.forEach((p,i)=>{stems+=`<path d="M${p.x} ${p.y} Q${(p.x+base.x)/2} ${(p.y+base.y)/2+10} ${base.x+(i-n/2)*1.2} ${base.y}" stroke="${stem}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
    const shape=a.shape==="mix"?["daisy","tulip","rose","sun"][i%4]:a.shape;heads+=head(shape,p.x,p.y,n===1?1.7:1,a.colors[i])});
  const leaf=n===1?`<path d="M100 130 C80 118 72 128 70 138 C84 140 94 136 100 130Z" fill="${stem}"/>`:"";
  const wrap=a.wrap?`<path d="M52 112 L148 112 L112 182 L88 182Z" fill="${a.wrap}" stroke="#D9C7CF" stroke-width="1.5"/><path d="M52 112 L88 182 M148 112 L112 182" stroke="#E6D6DD" stroke-width="1"/><path d="M90 150 C78 140 76 160 90 154 M110 150 C122 140 124 160 110 154" fill="none" stroke="#C2365F" stroke-width="3"/><circle cx="100" cy="152" r="4" fill="#C2365F"/>`:"";
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${stems}${leaf}${wrap}${heads}</svg>`;
}
function keySVG(a){
  const ring=`<circle cx="100" cy="34" r="16" fill="none" stroke="#A9A2AD" stroke-width="4"/><path d="M100 50 L100 70" stroke="#A9A2AD" stroke-width="3" stroke-dasharray="4 3"/>`;
  if(a.kind==="keybouquet"){
    let s=`<path d="M92 120 L100 160 M100 120 L100 160 M108 120 L100 160" stroke="${stem}" stroke-width="3"/><path d="M86 138 L114 138 L106 164 L94 164Z" fill="#FFF4F7" stroke="#D9C7CF"/>`;
    s+=head("daisy",86,108,1,a.colors[0])+head("tulip",114,108,1,a.colors[2])+head("rose",100,92,1,a.colors[1]);
    return `<svg viewBox="0 0 200 200" aria-hidden="true">${ring}<path d="M100 70 L100 84" stroke="#A9A2AD" stroke-width="3"/>${s}</svg>`;
  }
  return `<svg viewBox="0 0 200 200" aria-hidden="true">${ring}${head(a.shape,100,112,2.4,a.colors[0],a.center)}</svg>`;
}
function boxSVG(a){
  let h="";const c=a.colors;for(let r=0;r<3;r++)for(let i=0;i<3;i++){const k=r*3+i;h+=head("rose",70+i*30,88+r*16-(r?0:4),1.05,c[k%c.length])}
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><path d="M48 100 L152 100 L146 176 Q100 184 54 176Z" fill="${a.box||"#2B2B33"}"/><path d="M48 100 L152 100" stroke="#C99A2E" stroke-width="3"/>${h}<path d="M88 150 h24" stroke="#C99A2E" stroke-width="2"/></svg>`;
}
function gajraSVG(a){
  let h="";for(let i=0;i<14;i++){const t=i/14*Math.PI*2;h+=head("daisy",100+Math.cos(t)*58,100+Math.sin(t)*58,.75,a.colors[i%2],"#F5B823")}
  return `<svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="58" fill="none" stroke="${stem}" stroke-width="3"/>${h}<path d="M100 160 C92 176 84 182 80 190 M100 160 C108 176 116 182 120 190" stroke="#C2365F" stroke-width="3" fill="none"/></svg>`;
}
const DEFAULT_ART={bouquet:{kind:"bouquet",shape:"mix",colors:["#F7B5CD","#C7B2F0","#F9DD8C","#BFE3D0","#F28AB2"],wrap:"#FFFFFF"},
  box:{kind:"box",colors:["#F28AB2","#F7B5CD"],box:"#2B2B33"},key:{kind:"key",shape:"daisy",colors:["#F7B5CD"]},mini:{kind:"bouquet",shape:"tulip",colors:["#F28AB2"],wrap:null},
  hamper:{kind:"bouquet",shape:"daisy",colors:["#F9DD8C","#F28AB2","#A9D6F5"],wrap:"#FFF4F7"},jewel:{kind:"gajra",colors:["#FFFFFF","#F9DD8C"]},
  choco:{kind:"bouquet",shape:"mix",colors:["#F7B5CD","#C7B2F0","#FFFFFF","#F7B5CD"],wrap:"#FBE3EC"},pots:{kind:"bouquet",shape:"tulip",colors:["#F28AB2","#F7B5CD","#F9C59A"],wrap:"#FFFFFF"},
  hair:{kind:"key",shape:"daisy",colors:["#F7B5CD"]},decor:{kind:"gajra",colors:["#FFFFFF","#F28AB2"]}};
function drawArt(a){a=a||DEFAULT_ART.bouquet;return a.kind==="box"?boxSVG(a):a.kind==="gajra"?gajraSVG(a):a.kind==="bouquet"?bouquetSVG(a):keySVG(a)}
/* Signature Stem: a single tulip on a long stem (leaf colour can be lightened on dark backgrounds with --logo-leaf). */
const LOGO=`<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 61c0-13-3-22 1-33" fill="none" stroke="var(--logo-leaf,var(--emerald))" stroke-width="2.8" stroke-linecap="round"/><path d="M31.5 50c-5-5-11-4-13-1 4 4 9 4 13 1z" fill="var(--logo-leaf,var(--emerald))"/><path d="M32.4 42c4-5 10-5 12-2-4 4-8 4-12 2z" fill="var(--logo-leaf,var(--emerald))"/><path d="M23 11.75C23 24.4 28 29 33 29S43 24.4 43 11.75L38 16.35 33 6 28 16.35Z" fill="#B8738A"/><path d="M33 6 38 16.35C37 24.4 35 28 33 29 31 28 29 24.4 28 16.35Z" fill="#9C4F66" opacity=".6"/></svg>`;
/* The shop name as a two-line wordmark: first word in script, the rest small and spaced. */
const wordmark=name=>{const n=String(name||"Shop").trim(),i=n.indexOf(" ");return i<0?esc(n):`${esc(n.slice(0,i))}<span class="w2">${esc(n.slice(i+1))}</span>`};

/* ---------- formatting ---------- */
const esc=s=>String(s==null?"":s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* Photos are stored as paths inside the site (images/...). Pages in a sub-folder set data-base="../" on <html>.
   The admin keeps photos chosen but not yet published in PENDING_PHOTOS (path -> data URL). */
const ASSET_BASE=document.documentElement.dataset.base||"";
const PENDING_PHOTOS=new Map();
const photoSrc=ph=>!ph?"":/^(data:|https?:|blob:)/i.test(ph)?ph:PENDING_PHOTOS.has(ph)?PENDING_PHOTOS.get(ph):ASSET_BASE+ph;
const visual=(p,alt)=>p.photo?`<img src="${esc(photoSrc(p.photo))}" alt="${esc(alt==null?p.name:alt)}" loading="lazy">`:drawArt(p.art||DEFAULT_ART[p.cat]);
const rs=n=>"Rs "+(Math.round(Number(n))||0).toLocaleString("en-PK");
const num=s=>Number(String(s||"").replace(/[^\d]/g,""))||0;
const intl=p=>{let d=String(p||"").replace(/\D/g,"");if(d.startsWith("0"))d="92"+d.slice(1);return d};
const fmtDate=s=>{if(!s)return "";const d=new Date(s+"T00:00:00");return isNaN(d)?s:d.toLocaleDateString("en-PK",{day:"numeric",month:"short",year:"numeric"})};
const safeUrl=u=>/^https?:\/\//i.test(u||"")?u:"";
let toastTimer;function toast(t){const el=$("toast");el.textContent=t;el.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.hidden=true,2600)}

/* Delivery areas offered at checkout. The owner can change the list in the admin (Business info). */
const DEFAULT_AREAS=["Abdali Road", "Bahadurpur", "Bohar Gate", "Bosan Road", "Buch Executive Villas", "BZU / Zakariya Town", "Cantt", "Chowk Kumharan", "Chowk Shaheedan", "Chungi No. 9", "Citi Housing", "Daulat Gate", "Delhi Gate", "Dera Adda", "DHA Multan", "Double Phatak", "Fatima Jinnah Town", "Garden Town", "Ghanta Ghar", "Gulgasht Colony", "Haram Gate", "Hassan Parwana Colony", "Hussain Agahi", "Katchery Road", "Khanewal Road", "Kotla Tolay Khan", "LMQ Road", "Lohari Gate", "Masoom Shah Road", "Mattital Road", "MDA Chowk", "Model Town", "Mumtazabad", "Naqshband Colony", "Nawan Shehar", "New Multan", "Nishtar Road", "Northern Bypass", "Officers Colony", "Old Shujabad Road", "Pak Gate", "Peer Khurshid Colony", "Qadirpur Raan", "Qasim Bela", "Rashidabad", "Royal Orchard", "Sameejabad", "Shah Rukn-e-Alam Colony", "Shah Shams Colony", "Shalimar Colony", "Sher Shah Road", "Shujabad Road", "Suraj Miani", "Vehari Road", "Wapda Town"];
const shopAreas=S=>Array.isArray(S.shop.areas)&&S.shop.areas.length?S.shop.areas:DEFAULT_AREAS;

/* Payment accounts the owner lists in the admin (Payment & delivery). Rows without a number are not shown. */
const PAY_METHODS=["JazzCash","Easypaisa","SadaPay","NayaPay","Raast","MCB Bank","Meezan Bank","HBL","UBL","Bank Alfalah","Allied Bank","Bank Al Habib","Other bank"];
function payAccounts(S){const p=S.pay||{};
  if(Array.isArray(p.accounts))return p.accounts.filter(a=>a&&a.active!==false&&String(a.number||"").trim()).map(a=>({k:a.method||"Bank transfer",v:String(a.number).trim(),who:String(a.title||"").trim()}));
  const a=[];if(p.jazz)a.push({k:"JazzCash",v:p.jazz,who:p.jazzName});if(p.easy)a.push({k:"Easypaisa",v:p.easy,who:p.easyName});
  if(p.iban)a.push({k:p.bank||"Bank transfer",v:p.iban,who:p.bankName});return a}

/* Payment screenshots are re-encoded as a JPEG in the browser (at most `max` pixels on the long side), so an
   upload stays around 150–400 KB and still reads clearly. Throws "decode" when the browser cannot open the file. */
async function toJpeg(file,max,q){
  let src=null,url="";
  if(window.createImageBitmap){try{src=await createImageBitmap(file)}catch(e){src=null}}
  if(!src)src=await new Promise((res,rej)=>{url=URL.createObjectURL(file);const im=new Image();im.onload=()=>res(im);im.onerror=()=>rej(new Error("decode"));im.src=url});
  try{
    const w=src.width||src.naturalWidth,h=src.height||src.naturalHeight;if(!w||!h)throw new Error("decode");
    const s=Math.min(1,max/Math.max(w,h)),c=document.createElement("canvas");c.width=Math.max(1,Math.round(w*s));c.height=Math.max(1,Math.round(h*s));
    const x=c.getContext("2d");x.fillStyle="#FFFFFF";x.fillRect(0,0,c.width,c.height);x.drawImage(src,0,0,c.width,c.height);
    const b=await new Promise(r=>c.toBlob(r,"image/jpeg",q||.82));if(!b)throw new Error("decode");return b;
  }finally{if(url)URL.revokeObjectURL(url)}
}
const blobB64=b=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(",")[1]||"");r.onerror=()=>rej(new Error("read"));r.readAsDataURL(b)});
const randId=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),b=>"abcdefghijkmnpqrstuvwxyz23456789"[b%32]).join("");

/* Order IDs look like GA-261112-K7Q4: shop initials, order date (YYMMDD) and four random characters
   without look-alikes (no O/0, I/1, L), so customers can read them out on a call. */
function makeOrderNo(shopName){
  const ini=(shopName||"").split(/\s+/).map(w=>w[0]||"").join("").replace(/[^A-Za-z]/g,"").slice(0,3).toUpperCase()||"OR";
  const d=new Date(),p=n=>String(n).padStart(2,"0");
  const A="23456789ABCDEFGHJKMNPQRSTUVWXYZ",r=crypto.getRandomValues(new Uint8Array(4));
  return `${ini}-${String(d.getFullYear()).slice(2)}${p(d.getMonth()+1)}${p(d.getDate())}-${Array.from(r,b=>A[b%A.length]).join("")}`;
}

/* ---------- appearance: colour theme and font style, chosen in the admin (shop.json look) ---------- */
const THEMES = {
  rose: {name: "Rose Classic", note: "Dusty rose and evergreen. The original look.", v: {bg: "#FAF7F6", surface: "#FFFFFF", ink: "#261E21", muted: "#6F6468", line: "#EAE2E3", rose: "#9C4F66", "rose-ink": "#FFFFFF", emerald: "#2F4F45", "emerald-ink": "#FFFFFF", blush: "#F4EAEC", gold: "#A68545", stem: "#4D7A62"}},
  blush: {name: "Blush Pearl", note: "Softer pink with a warm gold band. Gentle and feminine.", v: {bg: "#FFF8F7", surface: "#FFFFFF", ink: "#3A2A2E", muted: "#76626A", line: "#F0E1E3", rose: "#B4566F", "rose-ink": "#FFFFFF", emerald: "#82643F", "emerald-ink": "#FFFFFF", blush: "#FBE9EC", gold: "#A68545", stem: "#6E8C6A"}},
  ivory: {name: "Ivory Gold", note: "Bridal ivory with antique gold. Suits the wedding season.", v: {bg: "#FBF8F1", surface: "#FFFFFF", ink: "#2E2A24", muted: "#6B6357", line: "#EDE5D6", rose: "#8B6B3E", "rose-ink": "#FFFFFF", emerald: "#3B3A36", "emerald-ink": "#F3E9D6", blush: "#F4ECDD", gold: "#A68545", stem: "#6B7F5A"}},
  midnight: {name: "Midnight Velvet", note: "Dark, with rose and gold. Suits the black rose range.", dark: true, v: {bg: "#1E1A1C", surface: "#2A2427", ink: "#F5EDEF", muted: "#BBADB2", line: "#3D3438", rose: "#D9A3B3", "rose-ink": "#1E1A1C", emerald: "#C9A96E", "emerald-ink": "#1E1A1C", blush: "#3A2F33", gold: "#C9A96E", stem: "#8DB59B"}}
};
const FONTS = {
  classic: {name: "Classic", pair: "Young Serif + Figtree", display: '"Young Serif",Georgia,serif', dw: 400, body: '"Figtree",ui-sans-serif,system-ui,sans-serif', q: "family=Young+Serif&family=Figtree:wght@400;600;700;800"},
  elegant: {name: "Elegant", pair: "Cormorant Garamond + Jost", display: '"Cormorant Garamond",Georgia,serif', dw: 600, body: '"Jost",ui-sans-serif,system-ui,sans-serif', q: "family=Cormorant+Garamond:wght@600&family=Jost:wght@400;500;600;700;800"},
  boutique: {name: "Soft boutique", pair: "Marcellus + Mulish", display: '"Marcellus",Georgia,serif', dw: 400, body: '"Mulish",ui-sans-serif,system-ui,sans-serif', q: "family=Marcellus&family=Mulish:wght@400;600;700;800"},
  book: {name: "Warm book", pair: "Lora + Nunito Sans", display: '"Lora",Georgia,serif', dw: 500, body: '"Nunito Sans",ui-sans-serif,system-ui,sans-serif', q: "family=Lora:wght@500&family=Nunito+Sans:wght@400;600;700;800"}
};
function loadFont(k) {
  const f = FONTS[k]; if (!f || document.querySelector(`link[data-font="${k}"]`)) return;
  const l = document.createElement("link"); l.rel = "stylesheet"; l.dataset.font = k;
  l.href = "https://fonts.googleapis.com/css2?" + f.q + "&display=swap"; document.head.appendChild(l);
}
/* Sets the theme's colours and the font pair as CSS variables on el (the whole page by default). */
function applyLook(look, el) {
  look = look || {}; el = el || document.documentElement;
  const t = THEMES[look.theme] || THEMES.rose, fk = FONTS[look.font] ? look.font : "classic", f = FONTS[fk];
  for (const k in t.v) el.style.setProperty("--" + k, t.v[k]);
  el.style.setProperty("--display", f.display); el.style.setProperty("--display-w", f.dw); el.style.setProperty("--body", f.body);
  el.dataset.look = THEMES[look.theme] ? look.theme : "rose";
  if (el === document.documentElement) { el.style.colorScheme = t.dark ? "dark" : "light"; const m = document.querySelector('meta[name="theme-color"]'); if (m) m.content = t.dark ? t.v.bg : t.v.emerald }
  if (fk !== "classic") loadFont(fk);
}
