// ==========================================
// SOUMYADIP MART – FULL FEATURE APP.JS
// ==========================================

let currentUser = null;
let currentTheme = 'light';
let currentCategory = 'all';
let currentSubcategory = 'all';
let searchQuery = '';
let currentSort = 'featured';
let cartItems = [];
let wishlistItems = [];
let activeCheckoutProduct = null;
let selectedPaymentMethod = 'UPI';
let currentCaptcha = '';
let currentReviewRating = 0;
let currentProductPageId = null;
let appliedCoupon = null;
let notifications = [];
let recentlyViewed = [];
let currentLang = 'en';

const SEED_USER = { name:"Soumyadip Samanta", email:"sousamanta01@gmail.com", phone:"+91 78650 82103", password:"password123" };
const ADMIN_CREDS = { email:"admin@soumyadipmart.com", password:"admin123" };
const COUPONS = {
  'WELCOME10': { discount: 10, type: 'percent', label: '10% Off' },
  'SOUMYADIP20': { discount: 20, type: 'percent', label: '20% Off' },
  'FREESHIP': { discount: 0, type: 'freeship', label: 'Free Shipping' }
};

// ===== TRANSLATIONS =====
const TRANSLATIONS = {
  en: { 'hero-title':'Experience Shopping in Motion', 'hero-subtitle':'Discover high-fashion apparel, smart gadgets, medical supplies, and skin care routines.', 'hero-tag':'AI Neural Shopping Engine', 'video-title':'Trending Video Spotlights', 'recently-viewed':'Recently Viewed', 'all-products':'All Products', 'newsletter-title':'Subscribe to Our Newsletter', 'newsletter-desc':'Get exclusive deals, flash sale alerts, and new arrivals straight to your inbox!', 'my-orders':'My Orders', 'footer-desc':'Your premier online destination for fashion, technology, healthcare, and beauty. Powered by Firebase & AI.', 'footer-categories':'Top Categories', 'footer-contact':'Contact Developer' },
  hi: { 'hero-title':'खरीदारी का अनुभव करें', 'hero-subtitle':'फैशन, गैजेट्स, मेडिकल सप्लाई और स्किन केयर की खोज करें।', 'hero-tag':'AI न्यूरल शॉपिंग इंजन', 'video-title':'ट्रेंडिंग वीडियो स्पॉटलाइट', 'recently-viewed':'हाल ही में देखा गया', 'all-products':'सभी उत्पाद', 'newsletter-title':'न्यूज़लेटर सदस्यता लें', 'newsletter-desc':'विशेष ऑफर्स, फ्लैश सेल अलर्ट और नई आगमन की जानकारी पाएं!', 'my-orders':'मेरे ऑर्डर', 'footer-desc':'फैशन, टेक्नोलॉजी, हेल्थकेयर और ब्यूटी के लिए आपका प्रमुख ऑनलाइन स्टोर।', 'footer-categories':'शीर्ष श्रेणियाँ', 'footer-contact':'डेवलपर से संपर्क' },
  bn: { 'hero-title':'কেনাকাটার অভিজ্ঞতা নিন', 'hero-subtitle':'ফ্যাশন, গ্যাজেট, মেডিকেল সাপ্লাই এবং স্কিন কেয়ার আবিষ্কার করুন।', 'hero-tag':'AI নিউরাল শপিং ইঞ্জিন', 'video-title':'ট্রেন্ডিং ভিডিও স্পটলাইট', 'recently-viewed':'সম্প্রতি দেখা হয়েছে', 'all-products':'সমস্ত পণ্য', 'newsletter-title':'নিউজলেটার সাবস্ক্রাইব করুন', 'newsletter-desc':'এক্সক্লুসিভ ডিল এবং ফ্ল্যাশ সেল অ্যালার্ট পান!', 'my-orders':'আমার অর্ডার', 'footer-desc':'ফ্যাশন, প্রযুক্তি, স্বাস্থ্যসেবা এবং সৌন্দর্যের জন্য আপনার প্রিমিয়ার অনলাইন গন্তব্য।', 'footer-categories':'শীর্ষ বিভাগ', 'footer-contact':'ডেভেলপারের সাথে যোগাযোগ' }
};

// ===== INIT =====
document.addEventListener('DOMContentLoaded', () => {
  initSeedAccounts();
  initTheme();
  initLang();
  initCategoriesUI();
  generateCaptcha();
  showSkeletonThenRender();
  initBackToTop();
  loadRecentlyViewed();
  checkAuthStatus();
  updateFirebaseStatusIndicator();
  registerServiceWorker();
  addWelcomeNotification();
});

function initSeedAccounts() {
  let users = JSON.parse(localStorage.getItem('aura_users')) || [];
  if (!users.some(u => u.email.toLowerCase() === SEED_USER.email.toLowerCase())) {
    users.push(SEED_USER);
    localStorage.setItem('aura_users', JSON.stringify(users));
  }
}

// ===== SKELETON LOADING =====
function showSkeletonThenRender() {
  const skeleton = document.getElementById('skeletonGrid');
  const grid = document.getElementById('productGrid');
  if (skeleton) skeleton.style.display = 'grid';
  if (grid) grid.style.display = 'none';
  setTimeout(() => {
    if (skeleton) skeleton.style.display = 'none';
    if (grid) grid.style.display = 'grid';
    renderProducts();
  }, 800);
}

// ===== BACK TO TOP =====
function initBackToTop() {
  const btn = document.getElementById('backToTopBtn');
  window.addEventListener('scroll', () => {
    if (btn) btn.classList.toggle('visible', window.scrollY > 300);
  });
}

// ===== PWA SERVICE WORKER =====
function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/service-worker.js').catch(err => console.warn('SW:', err));
  }
}

// ===== CAPTCHA =====
function generateCaptcha() {
  const chars = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 6; i++) code += chars.charAt(Math.floor(Math.random() * chars.length));
  currentCaptcha = code;
  const box = document.getElementById('captchaBox');
  if (box) box.textContent = code;
}

// ===== MULTI-LANGUAGE =====
function initLang() {
  currentLang = localStorage.getItem('aura_lang') || 'en';
  applyLang();
}
function cycleLang() {
  const langs = ['en','hi','bn'];
  const idx = (langs.indexOf(currentLang) + 1) % langs.length;
  currentLang = langs[idx];
  localStorage.setItem('aura_lang', currentLang);
  applyLang();
  showToast(`Language: ${currentLang === 'en' ? 'English' : currentLang === 'hi' ? 'हिंदी' : 'বাংলা'}`, 'info');
}
function applyLang() {
  const label = document.getElementById('langLabel');
  if (label) label.textContent = currentLang.toUpperCase();
  const dict = TRANSLATIONS[currentLang] || TRANSLATIONS.en;
  document.querySelectorAll('[data-lang]').forEach(el => {
    const key = el.getAttribute('data-lang');
    if (dict[key]) el.textContent = dict[key];
  });
}

// ===== NOTIFICATIONS =====
function addWelcomeNotification() {
  addNotification('welcome', '🎉 Welcome to Soumyadip Mart!', 'Explore 50+ products across 7 categories.');
  addNotification('sale', '🔥 Flash Sale: Use code WELCOME10', 'Get 10% off on your first order today!');
}
function addNotification(type, title, text) {
  notifications.unshift({ id: Date.now() + Math.random(), type, title, text, time: new Date(), read: false });
  updateNotifBadge();
}
function updateNotifBadge() {
  const badge = document.getElementById('notifBadge');
  const unread = notifications.filter(n => !n.read).length;
  if (badge) badge.textContent = unread;
}
function toggleNotifDropdown() {
  const dd = document.getElementById('notifDropdown');
  if (!dd) return;
  dd.classList.toggle('active');
  if (dd.classList.contains('active')) renderNotifications();
}
function renderNotifications() {
  const list = document.getElementById('notifList');
  if (!list) return;
  if (notifications.length === 0) {
    list.innerHTML = '<div style="padding:20px;text-align:center;color:var(--text-muted);font-size:.85rem;">No notifications</div>';
    return;
  }
  const iconMap = { welcome:'fa-party-horn', sale:'fa-tag', order:'fa-box', system:'fa-bell' };
  const colorMap = { welcome:'var(--success)', sale:'var(--accent)', order:'var(--primary)', system:'var(--info)' };
  list.innerHTML = notifications.slice(0,10).map(n => `
    <div class="notif-item ${n.read ? '' : 'unread'}" onclick="markNotifRead('${n.id}')">
      <div class="notif-icon" style="background:${colorMap[n.type]||'var(--primary)'};color:#fff;"><i class="fa-solid ${iconMap[n.type]||'fa-bell'}"></i></div>
      <div><div class="notif-text"><strong>${n.title}</strong><br>${n.text}</div><div class="notif-time">${timeAgo(n.time)}</div></div>
    </div>
  `).join('');
}
function markNotifRead(id) {
  const n = notifications.find(x => String(x.id) === String(id));
  if (n) n.read = true;
  updateNotifBadge();
  renderNotifications();
}
function clearNotifications() { notifications = []; updateNotifBadge(); renderNotifications(); }
function timeAgo(date) {
  const s = Math.floor((new Date() - new Date(date)) / 1000);
  if (s < 60) return 'Just now';
  if (s < 3600) return Math.floor(s/60) + 'm ago';
  if (s < 86400) return Math.floor(s/3600) + 'h ago';
  return Math.floor(s/86400) + 'd ago';
}

// ===== AUTH =====
function checkAuthStatus() {
  if (typeof firebaseAuth !== 'undefined' && firebaseAuth !== null && isFirebaseConnected) {
    firebaseAuth.onAuthStateChanged(async user => {
      if (user) { currentUser = { uid:user.uid, name:user.displayName||user.email.split('@')[0], email:user.email, phone:"+91 78650 82103" }; localStorage.setItem('aura_logged_user',JSON.stringify(currentUser)); updateHeaderUser(); closeAuthOverlay(); await loadUserDataFromFirestore(user.uid); }
      else verifyLocalAuthSession();
    });
  } else verifyLocalAuthSession();
}
function verifyLocalAuthSession() {
  const s = localStorage.getItem('aura_logged_user');
  if (s) { try { currentUser = JSON.parse(s); updateHeaderUser(); closeAuthOverlay(); loadCartAndWishlist(); } catch(e) { currentUser=null; openAuthOverlay(); } }
  else { currentUser=null; openAuthOverlay(); }
}
function updateFirebaseStatusIndicator() {
  const pill = document.getElementById('firebaseStatusPill');
  if (!pill) return;
  if (typeof isFirebaseConnected !== 'undefined' && isFirebaseConnected) { pill.innerHTML = '<i class="fa-solid fa-fire" style="color:#f59e0b;"></i> Firebase Active'; pill.style.borderColor='rgba(245,158,11,.5)'; }
  else { pill.innerHTML = '<i class="fa-solid fa-cloud" style="color:#38bdf8;"></i> Firebase Ready'; }
}
function updateHeaderUser() {
  const av = document.getElementById('userAvatar'), nm = document.getElementById('userNameDisplay');
  if (currentUser) { if(av) av.textContent=currentUser.name?currentUser.name.charAt(0).toUpperCase():'S'; if(nm) nm.textContent=currentUser.name||'User'; }
  else { if(av) av.textContent='?'; if(nm) nm.textContent='Sign In'; }
}
function handleHeaderProfileClick() {
  if (currentUser) {
    const isAdmin = currentUser.email.toLowerCase() === ADMIN_CREDS.email;
    let msg = `Logged in as ${currentUser.name} (${currentUser.email}).\n\n1. My Orders\n2. ${isAdmin ? 'Admin Dashboard\n3. ' : ''}Sign Out`;
    const choice = prompt(msg, isAdmin ? '1, 2, or 3' : '1 or 2');
    if (!choice) return;
    const c = choice.trim();
    if (c === '1') showMyOrders();
    else if (c === '2' && isAdmin) showAdminDashboard();
    else if ((c === '2' && !isAdmin) || (c === '3' && isAdmin)) {
      if (typeof firebaseAuth !== 'undefined' && firebaseAuth) firebaseAuth.signOut();
      localStorage.removeItem('aura_logged_user'); currentUser=null; cartItems=[]; wishlistItems=[];
      updateHeaderUser(); updateBadges(); openAuthOverlay(); showToast('Signed out.','info');
    }
  } else openAuthOverlay();
}
function openAuthOverlay() { const o=document.getElementById('authOverlay'); if(o){o.classList.remove('hidden'); generateCaptcha(); initAIMovementCanvas(); startAITextAnimation();} }
function closeAuthOverlay() { const o=document.getElementById('authOverlay'); if(o) o.classList.add('hidden'); }

// ===== AI CANVAS =====
let aiCanvasAnimId=null, aiMouse={x:null,y:null};
function initAIMovementCanvas() {
  const c=document.getElementById('aiMovementCanvas'); if(!c) return; const ctx=c.getContext('2d');
  c.width=window.innerWidth; c.height=window.innerHeight;
  window.addEventListener('resize',()=>{c.width=window.innerWidth;c.height=window.innerHeight;});
  window.addEventListener('mousemove',e=>{aiMouse.x=e.clientX;aiMouse.y=e.clientY;});
  const ps=[]; const n=Math.min(Math.floor(window.innerWidth/15),70);
  for(let i=0;i<n;i++) ps.push({x:Math.random()*c.width,y:Math.random()*c.height,vx:(Math.random()-.5)*1.5,vy:(Math.random()-.5)*1.5,r:Math.random()*2.5+1,col:Math.random()>.5?'#00f2fe':'#4f46e5'});
  if(aiCanvasAnimId) cancelAnimationFrame(aiCanvasAnimId);
  function draw(){ctx.clearRect(0,0,c.width,c.height);ps.forEach((p,i)=>{p.x+=p.vx;p.y+=p.vy;if(p.x<0||p.x>c.width)p.vx*=-1;if(p.y<0||p.y>c.height)p.vy*=-1;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,Math.PI*2);ctx.fillStyle=p.col;ctx.shadowBlur=8;ctx.shadowColor=p.col;ctx.fill();for(let j=i+1;j<ps.length;j++){const q=ps[j],d=Math.hypot(p.x-q.x,p.y-q.y);if(d<110){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(q.x,q.y);ctx.strokeStyle=`rgba(0,242,254,${1-d/110})`;ctx.lineWidth=.8;ctx.stroke();}}if(aiMouse.x&&aiMouse.y){const md=Math.hypot(p.x-aiMouse.x,p.y-aiMouse.y);if(md<140){ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(aiMouse.x,aiMouse.y);ctx.strokeStyle=`rgba(79,70,229,${1-md/140})`;ctx.lineWidth=1.2;ctx.stroke();}}});aiCanvasAnimId=requestAnimationFrame(draw);}
  draw();
}
let aiTextIndex=0;
const aiPhrases=["Verify Security CAPTCHA...","AI Neural Security Active...","Welcome to Soumyadip Mart!"];
function startAITextAnimation(){const t=document.getElementById('aiTypingText');if(!t)return;let p=aiPhrases[aiTextIndex%aiPhrases.length],ci=0;t.textContent='';function typ(){if(ci<p.length){t.textContent+=p.charAt(ci);ci++;setTimeout(typ,40);}else setTimeout(()=>{aiTextIndex++;startAITextAnimation();},2500);}typ();}

function switchAuthTab(tab){const lf=document.getElementById('loginForm'),rf=document.getElementById('registerForm'),lb=document.getElementById('tabLoginBtn'),rb=document.getElementById('tabRegisterBtn');if(!lf||!rf)return;if(tab==='login'){lf.style.display='block';rf.style.display='none';lb&&lb.classList.add('active');rb&&rb.classList.remove('active');generateCaptcha();}else{lf.style.display='none';rf.style.display='block';rb&&rb.classList.add('active');lb&&lb.classList.remove('active');}}

// ===== STRICT AUTH + CAPTCHA =====
async function handleLogin(e){
  if(e)e.preventDefault();
  const ei=document.getElementById('loginEmail'),pi=document.getElementById('loginPassword'),ci=document.getElementById('captchaInput');
  let email=ei?ei.value.trim():'',pass=pi?pi.value:'',cap=ci?ci.value.trim().toUpperCase():'';
  if(!email||!pass){showToast('Enter Email & Password.','warning');return false;}
  if(!cap||cap!==currentCaptcha.toUpperCase()){showToast('❌ Invalid CAPTCHA!','warning');generateCaptcha();if(ci)ci.value='';return false;}
  // Check admin
  if(email.toLowerCase()===ADMIN_CREDS.email&&pass===ADMIN_CREDS.password){
    currentUser={name:'Admin',email:ADMIN_CREDS.email,phone:'+91 78650 82103',isAdmin:true};
    localStorage.setItem('aura_logged_user',JSON.stringify(currentUser));closeAuthOverlay();updateHeaderUser();loadCartAndWishlist();
    showToast('Admin login successful!','success');addNotification('system','🔑 Admin Access','Logged in as administrator.');return false;
  }
  if(isFirebaseConnected&&typeof firebaseAuth!=='undefined'){try{const uc=await firebaseAuth.signInWithEmailAndPassword(email,pass);currentUser={uid:uc.user.uid,name:uc.user.displayName||email.split('@')[0],email,phone:"+91 78650 82103"};localStorage.setItem('aura_logged_user',JSON.stringify(currentUser));closeAuthOverlay();updateHeaderUser();showToast(`Welcome back!`,'success');return false;}catch(err){console.warn('Firebase:',err.message);}}
  let users=JSON.parse(localStorage.getItem('aura_users'))||[];
  let found=users.find(u=>u.email.toLowerCase()===email.toLowerCase());
  if(!found){showToast('❌ Account not found! Register first.','warning');generateCaptcha();switchAuthTab('register');return false;}
  if(found.password!==pass){showToast('❌ Wrong Password!','warning');generateCaptcha();if(pi)pi.value='';return false;}
  currentUser=found;localStorage.setItem('aura_logged_user',JSON.stringify(currentUser));closeAuthOverlay();updateHeaderUser();loadCartAndWishlist();
  showToast(`Welcome, ${currentUser.name}!`,'success');addNotification('system','✅ Signed In',`Welcome back, ${currentUser.name}!`);return false;
}
async function handleRegister(e){
  if(e)e.preventDefault();
  let name=(document.getElementById('regName')||{}).value?.trim()||'User';
  let phone=(document.getElementById('regPhone')||{}).value?.trim()||'+91 78650 82103';
  let email=(document.getElementById('regEmail')||{}).value?.trim()||'';
  let pass=(document.getElementById('regPassword')||{}).value||'';
  if(!email||!pass){showToast('Enter Email & Password.','warning');return false;}
  let users=JSON.parse(localStorage.getItem('aura_users'))||[];
  if(users.find(u=>u.email.toLowerCase()===email.toLowerCase())){showToast('Account exists! Sign In.','info');switchAuthTab('login');return false;}
  const nu={name,phone,email,password:pass};users.push(nu);localStorage.setItem('aura_users',JSON.stringify(users));
  if(isFirebaseConnected&&typeof firebaseAuth!=='undefined'){try{const uc=await firebaseAuth.createUserWithEmailAndPassword(email,pass);if(uc.user)await uc.user.updateProfile({displayName:name});nu.uid=uc.user.uid;}catch(err){console.warn('Firebase:',err.message);}}
  currentUser=nu;localStorage.setItem('aura_logged_user',JSON.stringify(currentUser));closeAuthOverlay();updateHeaderUser();loadCartAndWishlist();
  showToast(`Account created! Welcome, ${name}!`,'success');addNotification('welcome','🎊 Account Created',`Welcome to Soumyadip Mart, ${name}!`);return false;
}
function oneClickQuickRegister(){const id=Math.floor(100+Math.random()*900);const nu={name:"Quick User",phone:"+91 78650 82103",email:`user${id}@gmail.com`,password:"password123"};let u=JSON.parse(localStorage.getItem('aura_users'))||[];u.push(nu);localStorage.setItem('aura_users',JSON.stringify(u));currentUser=nu;localStorage.setItem('aura_logged_user',JSON.stringify(currentUser));closeAuthOverlay();updateHeaderUser();loadCartAndWishlist();showToast(`Unlocked! Email:${nu.email}`,'success');}

// ===== THEME =====
function initTheme(){currentTheme=localStorage.getItem('aura_theme')||'light';document.documentElement.setAttribute('data-theme',currentTheme);updateThemeIcon();}
function toggleTheme(){currentTheme=currentTheme==='light'?'dark':'light';document.documentElement.setAttribute('data-theme',currentTheme);localStorage.setItem('aura_theme',currentTheme);updateThemeIcon();showToast(`${currentTheme.toUpperCase()} mode`,'info');}
function updateThemeIcon(){const b=document.getElementById('themeToggleBtn');if(b)b.innerHTML=currentTheme==='dark'?'<i class="fa-solid fa-sun" style="color:#f59e0b;"></i>':'<i class="fa-solid fa-moon"></i>';}

// ===== CATEGORIES =====
function initCategoriesUI(){const c=document.getElementById('categoryPillsContainer');if(!c)return;c.innerHTML=CATEGORIES_DATA.map(cat=>`<button class="cat-pill-btn ${cat.id===currentCategory?'active':''}" onclick="selectCategory('${cat.id}')"><i class="fa-solid fa-${cat.icon||'tag'}"></i> ${cat.name}</button>`).join('');}
function selectCategory(id){currentCategory=id;currentSubcategory='all';initCategoriesUI();const sb=document.getElementById('subcategoryNavBar'),sc=document.getElementById('subcategoryPillsContainer'),co=CATEGORIES_DATA.find(c=>c.id===id);if(co&&co.subcategories&&co.subcategories.length>0){sb.classList.add('active');sc.innerHTML=co.subcategories.map(s=>`<button class="subcat-btn ${s.id===currentSubcategory?'active':''}" onclick="selectSubcategory('${s.id}')">${s.name}</button>`).join('');}else sb.classList.remove('active');const h=document.getElementById('activeCategoryHeading');if(h)h.textContent=co?co.name:'Products';renderProducts();showCatalogView();}
function selectSubcategory(id){currentSubcategory=id;const co=CATEGORIES_DATA.find(c=>c.id===currentCategory);if(co){const sc=document.getElementById('subcategoryPillsContainer');if(sc)sc.innerHTML=co.subcategories.map(s=>`<button class="subcat-btn ${s.id===currentSubcategory?'active':''}" onclick="selectSubcategory('${s.id}')">${s.name}</button>`).join('');}renderProducts();}

// ===== NAVIGATION =====
function showCatalogView(){['storeCatalogView'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='block';});['productPageView','myOrdersPanel','adminPanel'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none';});renderRecentlyViewed();window.scrollTo({top:0,behavior:'smooth'});}

// ===== RECENTLY VIEWED =====
function loadRecentlyViewed(){recentlyViewed=JSON.parse(localStorage.getItem('aura_recently_viewed'))||[];}
function addToRecentlyViewed(productId){recentlyViewed=recentlyViewed.filter(id=>id!==productId);recentlyViewed.unshift(productId);if(recentlyViewed.length>8)recentlyViewed=recentlyViewed.slice(0,8);localStorage.setItem('aura_recently_viewed',JSON.stringify(recentlyViewed));}
function renderRecentlyViewed(){const sec=document.getElementById('recentlyViewedSection'),grid=document.getElementById('recentlyViewedGrid');if(!sec||!grid)return;if(recentlyViewed.length===0){sec.style.display='none';return;}sec.style.display='block';grid.innerHTML=recentlyViewed.map(id=>{const p=PRODUCTS_DATA.find(x=>x.id===id);if(!p)return '';return `<div class="recently-viewed-card" onclick="openProductPage('${p.id}')"><img src="${p.image}" alt="${p.name}"><div class="rv-info"><h4>${p.name}</h4><span>₹${p.price.toLocaleString('en-IN')}</span></div></div>`;}).join('');}

// ===== PRODUCT PAGE =====
function openProductPage(productId){
  const p=PRODUCTS_DATA.find(x=>x.id===productId);if(!p)return;
  currentProductPageId=productId;addToRecentlyViewed(productId);
  document.getElementById('storeCatalogView').style.display='none';
  document.getElementById('myOrdersPanel').style.display='none';
  document.getElementById('adminPanel').style.display='none';
  document.getElementById('productPageView').style.display='block';
  window.scrollTo({top:0,behavior:'smooth'});
  const disc=Math.round(((p.originalPrice-p.price)/p.originalPrice)*100);
  const isW=wishlistItems.some(x=>x.id===p.id);
  const gallery=p.gallery||[p.image];
  const thumbsHtml=gallery.map((img,i)=>`<div class="gallery-thumb ${i===0?'active':''}" onclick="swapGalleryImage('${img}',this)"><img src="${img}" alt="View ${i+1}"></div>`).join('');
  const specsHtml=Object.entries(p.specs||{}).map(([k,v])=>`<tr style="border-bottom:1px solid var(--border);"><td style="padding:10px;font-weight:700;color:var(--text-muted);width:40%;">${k}</td><td style="padding:10px;font-weight:600;">${v}</td></tr>`).join('');
  document.getElementById('productPageContent').innerHTML=`
    <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(320px,1fr));gap:40px;background:var(--bg-card);border:1px solid var(--border);border-radius:var(--radius-lg);padding:36px;box-shadow:var(--shadow-md);">
      <div><div style="position:relative;border-radius:var(--radius-md);overflow:hidden;border:1px solid var(--border);background:var(--bg-secondary);"><img id="productMainImage" src="${gallery[0]}" alt="${p.name}" style="width:100%;height:420px;object-fit:cover;transition:opacity .3s;"><span class="discount-tag" style="top:16px;left:16px;font-size:.85rem;padding:6px 12px;">${disc}% OFF</span></div><div class="product-gallery-thumbs">${thumbsHtml}</div></div>
      <div><span class="product-brand" style="font-size:.9rem;">${p.brand}</span><h1 style="font-size:2rem;font-weight:800;margin:6px 0 12px;line-height:1.2;">${p.name}</h1>
        <div class="product-rating" style="font-size:1rem;margin-bottom:16px;"><i class="fa-solid fa-star" style="color:var(--warning);"></i> <strong>${p.rating}</strong> <span class="reviews-text">(${p.reviewsCount} reviews)</span><span style="margin-left:12px;color:var(--success);font-weight:700;"><i class="fa-solid fa-circle-check"></i> In Stock</span></div>
        <div class="product-price-row" style="margin-bottom:20px;"><span class="current-price" style="font-size:2.2rem;color:var(--primary);">₹${p.price.toLocaleString('en-IN')}</span><span class="original-price" style="font-size:1.2rem;">₹${p.originalPrice.toLocaleString('en-IN')}</span></div>
        <p style="font-size:1rem;color:var(--text-muted);line-height:1.6;margin-bottom:24px;">${p.description}</p>
        <div style="background:var(--bg-secondary);padding:16px;border-radius:var(--radius-md);margin-bottom:24px;"><h4 style="margin-bottom:8px;font-size:.95rem;"><i class="fa-solid fa-truck-fast"></i> Delivery Checker</h4><div style="display:flex;gap:8px;"><input type="text" placeholder="Enter Pincode" style="flex:1;padding:8px 12px;border:1px solid var(--border);border-radius:6px;background:var(--bg-card);color:var(--text-main);"><button onclick="showToast('Delivery: 2-3 business days!','success')" style="padding:8px 16px;background:var(--primary);color:white;font-weight:700;border-radius:6px;">Check</button></div></div>
        <h3 style="font-size:1.1rem;margin-bottom:12px;">Specifications</h3><table style="width:100%;border-collapse:collapse;margin-bottom:28px;">${specsHtml}</table>
        <div style="display:flex;gap:16px;flex-wrap:wrap;"><button class="btn-add-cart" style="flex:1;min-width:160px;padding:14px;font-size:1rem;" onclick="addToCart('${p.id}')"><i class="fa-solid fa-cart-plus"></i> Add to Cart</button><button class="btn-buy-now" style="flex:1;min-width:160px;padding:14px;font-size:1rem;" onclick="triggerDirectBuy('${p.id}')"><i class="fa-solid fa-bolt"></i> Buy Now</button><button class="wishlist-heart-btn ${isW?'active':''}" style="position:static;width:50px;height:50px;border:1px solid var(--border);" onclick="toggleWishlist('${p.id}');openProductPage('${p.id}');"><i class="fa-${isW?'solid':'regular'} fa-heart"></i></button></div></div></div>`;
  renderRecommended(p);
  renderReviews(productId);
}
function swapGalleryImage(src,thumb){const img=document.getElementById('productMainImage');if(img){img.style.opacity='0';setTimeout(()=>{img.src=src;img.style.opacity='1';},200);}document.querySelectorAll('.gallery-thumb').forEach(t=>t.classList.remove('active'));if(thumb)thumb.classList.add('active');}

// ===== RECOMMENDED PRODUCTS =====
function renderRecommended(product){
  const sec=document.getElementById('recommendedSection'),grid=document.getElementById('recommendedGrid');if(!sec||!grid)return;
  const recs=PRODUCTS_DATA.filter(p=>p.category===product.category&&p.id!==product.id).slice(0,4);
  if(recs.length===0){sec.style.display='none';return;}
  sec.style.display='block';
  grid.innerHTML=recs.map(p=>{const d=Math.round(((p.originalPrice-p.price)/p.originalPrice)*100);return `<div class="product-card" onclick="openProductPage('${p.id}')"><div class="product-image-box"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="discount-tag">${d}% OFF</span></div><div class="product-info"><span class="product-brand">${p.brand}</span><h3 class="product-title">${p.name}</h3><div class="product-price-row"><span class="current-price">₹${p.price.toLocaleString('en-IN')}</span><span class="original-price">₹${p.originalPrice.toLocaleString('en-IN')}</span></div></div></div>`;}).join('');
}

// ===== REVIEWS =====
function setReviewRating(n){currentReviewRating=n;document.querySelectorAll('#starRatingInput i').forEach((s,i)=>s.classList.toggle('active',i<n));}
function submitReview(){
  if(!currentUser){openAuthOverlay();return;}if(!currentProductPageId)return;
  const text=(document.getElementById('reviewTextInput')||{}).value?.trim();
  if(!currentReviewRating||!text){showToast('Please add a star rating and comment.','warning');return;}
  let reviews=JSON.parse(localStorage.getItem('aura_reviews_'+currentProductPageId))||[];
  reviews.unshift({user:currentUser.name,email:currentUser.email,rating:currentReviewRating,text,date:new Date().toISOString()});
  localStorage.setItem('aura_reviews_'+currentProductPageId,JSON.stringify(reviews));
  showToast('Review submitted!','success');currentReviewRating=0;
  document.querySelectorAll('#starRatingInput i').forEach(s=>s.classList.remove('active'));
  if(document.getElementById('reviewTextInput'))document.getElementById('reviewTextInput').value='';
  renderReviews(currentProductPageId);
}
function renderReviews(productId){
  const sec=document.getElementById('reviewsSection'),list=document.getElementById('reviewsList');if(!sec||!list)return;
  sec.style.display='block';
  let reviews=JSON.parse(localStorage.getItem('aura_reviews_'+productId))||[];
  if(reviews.length===0){list.innerHTML='<p style="color:var(--text-muted);padding:16px;text-align:center;">No reviews yet. Be the first!</p>';return;}
  list.innerHTML=reviews.map(r=>{
    const stars='<i class="fa-solid fa-star"></i>'.repeat(r.rating)+'<i class="fa-regular fa-star"></i>'.repeat(5-r.rating);
    return `<div class="review-card"><div class="review-avatar">${(r.user||'U').charAt(0).toUpperCase()}</div><div class="review-body"><div class="review-stars">${stars}</div><span class="review-name">${r.user}</span> <span class="review-date">• ${new Date(r.date).toLocaleDateString('en-IN')}</span><p class="review-text">${escapeHtml(r.text)}</p></div></div>`;
  }).join('');
}

// ===== PRODUCTS =====
function renderProducts(){
  const grid=document.getElementById('productGrid'),count=document.getElementById('resultsCount');if(!grid)return;
  let f=[...PRODUCTS_DATA];
  if(currentCategory!=='all')f=f.filter(p=>p.category===currentCategory);
  if(currentSubcategory!=='all'&&!currentSubcategory.startsWith('all-'))f=f.filter(p=>p.subcategory===currentSubcategory);
  if(searchQuery){const q=searchQuery.toLowerCase();f=f.filter(p=>p.name.toLowerCase().includes(q)||p.brand.toLowerCase().includes(q)||p.category.toLowerCase().includes(q));}
  if(currentSort==='price-low')f.sort((a,b)=>a.price-b.price);else if(currentSort==='price-high')f.sort((a,b)=>b.price-a.price);else if(currentSort==='rating')f.sort((a,b)=>b.rating-a.rating);
  if(count)count.textContent=`Showing ${f.length} item${f.length===1?'':'s'}`;
  if(f.length===0){grid.innerHTML=`<div style="grid-column:1/-1;text-align:center;padding:48px;color:var(--text-muted);"><i class="fa-solid fa-box-open" style="font-size:3.5rem;margin-bottom:14px;"></i><h3>No Products Found</h3><button class="btn-primary-auth" style="max-width:200px;margin:16px auto;" onclick="selectCategory('all')">Reset</button></div>`;return;}
  grid.innerHTML=f.map(p=>{const d=Math.round(((p.originalPrice-p.price)/p.originalPrice)*100);const isW=wishlistItems.some(x=>x.id===p.id);return `<div class="product-card" onclick="openProductPage('${p.id}')"><div class="product-image-box"><img src="${p.image}" alt="${p.name}" loading="lazy"><span class="discount-tag">${d}% OFF</span><button class="wishlist-heart-btn ${isW?'active':''}" onclick="event.stopPropagation();toggleWishlist('${p.id}')"><i class="fa-${isW?'solid':'regular'} fa-heart"></i></button></div><div class="product-info"><span class="product-brand">${p.brand}</span><h3 class="product-title">${p.name}</h3><div class="product-rating"><i class="fa-solid fa-star"></i><span>${p.rating}</span><span class="reviews-text">(${p.reviewsCount})</span></div><div class="product-price-row"><span class="current-price">₹${p.price.toLocaleString('en-IN')}</span><span class="original-price">₹${p.originalPrice.toLocaleString('en-IN')}</span></div><div class="product-card-actions" onclick="event.stopPropagation()"><button class="btn-add-cart" onclick="addToCart('${p.id}')"><i class="fa-solid fa-cart-plus"></i> Cart</button><button class="btn-buy-now" onclick="triggerDirectBuy('${p.id}')"><i class="fa-solid fa-bolt"></i> Buy</button></div></div></div>`;}).join('');
}
function handleSortChange(v){currentSort=v;renderProducts();}
function handleSearch(v){searchQuery=v.trim();const dd=document.getElementById('searchResultsDropdown');if(!searchQuery){if(dd)dd.classList.remove('active');renderProducts();return;}const m=PRODUCTS_DATA.filter(p=>p.name.toLowerCase().includes(searchQuery.toLowerCase())||p.brand.toLowerCase().includes(searchQuery.toLowerCase())).slice(0,5);if(m.length>0&&dd){dd.classList.add('active');dd.innerHTML=m.map(p=>`<div class="search-result-item" onclick="openProductPage('${p.id}');document.getElementById('searchResultsDropdown').classList.remove('active');"><img src="${p.image}" alt="${p.name}"><div><strong style="font-size:.88rem;display:block;">${p.name}</strong><span style="font-size:.78rem;color:var(--primary);font-weight:700;">₹${p.price.toLocaleString('en-IN')}</span></div></div>`).join('');}else if(dd)dd.classList.remove('active');renderProducts();}
function scrollToCatalog(){const s=document.getElementById('catalogSection');if(s)s.scrollIntoView({behavior:'smooth'});}

// ===== CART & WISHLIST =====
function loadCartAndWishlist(){if(!currentUser)return;const k=currentUser.email;cartItems=JSON.parse(localStorage.getItem(`aura_cart_${k}`))||[];wishlistItems=JSON.parse(localStorage.getItem(`aura_wish_${k}`))||[];updateBadges();}
async function loadUserDataFromFirestore(uid){if(!isFirebaseConnected||typeof firebaseDb==='undefined')return;try{const c=await firebaseDb.collection('carts').doc(uid).get();if(c.exists)cartItems=c.data().items||[];const w=await firebaseDb.collection('wishlists').doc(uid).get();if(w.exists)wishlistItems=w.data().items||[];updateBadges();}catch(e){console.warn('Firestore:',e.message);}}
async function saveCartAndWishlist(){if(!currentUser)return;const k=currentUser.email;localStorage.setItem(`aura_cart_${k}`,JSON.stringify(cartItems));localStorage.setItem(`aura_wish_${k}`,JSON.stringify(wishlistItems));updateBadges();if(isFirebaseConnected&&typeof firebaseDb!=='undefined'&&currentUser.uid){try{await firebaseDb.collection('carts').doc(currentUser.uid).set({items:cartItems},{merge:true});await firebaseDb.collection('wishlists').doc(currentUser.uid).set({items:wishlistItems},{merge:true});}catch(e){console.warn('Firestore:',e.message);}}}
function updateBadges(){const cb=document.getElementById('cartBadge'),wb=document.getElementById('wishlistBadge');if(cb)cb.textContent=cartItems.reduce((s,i)=>s+i.quantity,0);if(wb)wb.textContent=wishlistItems.length;}
function addToCart(id){if(!currentUser){openAuthOverlay();return;}const p=PRODUCTS_DATA.find(x=>x.id===id);if(!p)return;const ex=cartItems.find(x=>x.id===id);if(ex)ex.quantity+=1;else cartItems.push({id:p.id,name:p.name,price:p.price,image:p.image,quantity:1});saveCartAndWishlist();showToast(`Added "${p.name}" to cart!`,'success');}
function toggleWishlist(id){if(!currentUser){openAuthOverlay();return;}const p=PRODUCTS_DATA.find(x=>x.id===id);if(!p)return;const idx=wishlistItems.findIndex(x=>x.id===id);if(idx>-1){wishlistItems.splice(idx,1);showToast('Removed from wishlist','info');}else{wishlistItems.push({id:p.id,name:p.name,price:p.price,image:p.image});showToast(`Added "${p.name}" to wishlist!`,'success');}saveCartAndWishlist();renderProducts();}
function openDrawer(id){if(!currentUser){openAuthOverlay();return;}const bg=document.getElementById('drawerBackdrop');if(bg)bg.classList.add('active');const d=document.getElementById(id);if(d)d.classList.add('active');if(id==='cartDrawer')renderCartDrawer();if(id==='wishlistDrawer')renderWishlistDrawer();}
function closeAllDrawers(){['drawerBackdrop','cartDrawer','wishlistDrawer'].forEach(id=>{const e=document.getElementById(id);if(e)e.classList.remove('active');});}
function renderCartDrawer(){const c=document.getElementById('cartDrawerContent'),td=document.getElementById('cartTotalDisplay');if(!c)return;if(cartItems.length===0){c.innerHTML='<div class="empty-state"><i class="fa-solid fa-cart-flatbed"></i><h3>Cart Empty</h3></div>';if(td)td.textContent='₹0';return;}let gt=0;c.innerHTML=cartItems.map(i=>{gt+=i.price*i.quantity;return `<div class="cart-item-row"><img src="${i.image}" alt="${i.name}"><div class="cart-item-info"><div class="cart-item-title">${i.name}</div><div class="cart-item-price">₹${i.price.toLocaleString('en-IN')}</div><div class="quantity-controls"><button class="qty-btn" onclick="updateCartQty('${i.id}',-1)">-</button><span class="qty-val">${i.quantity}</span><button class="qty-btn" onclick="updateCartQty('${i.id}',1)">+</button></div></div><button onclick="removeCartItem('${i.id}')" style="color:var(--accent);font-size:1.1rem;"><i class="fa-solid fa-trash-can"></i></button></div>`;}).join('');if(td)td.textContent=`₹${gt.toLocaleString('en-IN')}`;}
function updateCartQty(id,d){const i=cartItems.find(x=>x.id===id);if(!i)return;i.quantity+=d;if(i.quantity<=0){removeCartItem(id);return;}saveCartAndWishlist();renderCartDrawer();}
function removeCartItem(id){cartItems=cartItems.filter(x=>x.id!==id);saveCartAndWishlist();renderCartDrawer();showToast('Removed','info');}
function renderWishlistDrawer(){const c=document.getElementById('wishlistDrawerContent');if(!c)return;if(wishlistItems.length===0){c.innerHTML='<div class="empty-state"><i class="fa-solid fa-heart-crack"></i><h3>No Favorites</h3></div>';return;}c.innerHTML=wishlistItems.map(i=>`<div class="cart-item-row"><img src="${i.image}" alt="${i.name}"><div class="cart-item-info"><div class="cart-item-title">${i.name}</div><div class="cart-item-price">₹${i.price.toLocaleString('en-IN')}</div><button class="btn-add-cart" style="padding:4px 10px;font-size:.78rem;" onclick="addToCart('${i.id}')">Move to Cart</button></div><button onclick="toggleWishlist('${i.id}')" style="color:var(--accent);font-size:1.1rem;"><i class="fa-solid fa-xmark"></i></button></div>`).join('');}

// ===== CHECKOUT & COUPONS =====
function triggerDirectBuy(id){if(!currentUser){openAuthOverlay();return;}const p=PRODUCTS_DATA.find(x=>x.id===id);if(!p)return;activeCheckoutProduct=p;appliedCoupon=null;renderCheckoutSummary();document.getElementById('couponResult').innerHTML='';document.getElementById('checkoutModal').classList.add('active');}
function proceedCartToCheckout(){if(cartItems.length===0){showToast('Cart empty!','warning');return;}if(!currentUser){openAuthOverlay();return;}activeCheckoutProduct=null;appliedCoupon=null;closeAllDrawers();renderCheckoutSummary();document.getElementById('couponResult').innerHTML='';document.getElementById('checkoutModal').classList.add('active');}
function applyCoupon(){const inp=document.getElementById('couponInput'),res=document.getElementById('couponResult');if(!inp||!res)return;const code=inp.value.trim().toUpperCase();const coupon=COUPONS[code];if(!coupon){res.innerHTML=`<div class="coupon-result error"><i class="fa-solid fa-xmark"></i> Invalid code "${code}"</div>`;appliedCoupon=null;renderCheckoutSummary();return;}appliedCoupon={code,...coupon};res.innerHTML=`<div class="coupon-result success"><i class="fa-solid fa-check"></i> "${code}" applied! ${coupon.label}</div>`;showToast(`Coupon ${code} applied!`,'success');renderCheckoutSummary();}
function renderCheckoutSummary(){const sb=document.getElementById('checkoutSummaryBox');if(!sb)return;let total=0;if(activeCheckoutProduct){total=activeCheckoutProduct.price;sb.innerHTML=`<strong>Item:</strong> ${activeCheckoutProduct.name} (x1) <strong style="float:right;color:var(--primary);">₹${total.toLocaleString('en-IN')}</strong>`;}else{cartItems.forEach(i=>total+=i.price*i.quantity);sb.innerHTML=`<strong>Cart (${cartItems.length} items):</strong>`+cartItems.map(i=>`<div style="display:flex;justify-content:space-between;font-size:.85rem;margin:4px 0;"><span>${i.name} (x${i.quantity})</span><span>₹${(i.price*i.quantity).toLocaleString('en-IN')}</span></div>`).join('');}
  let discAmt=0;if(appliedCoupon&&appliedCoupon.type==='percent'){discAmt=Math.round(total*appliedCoupon.discount/100);sb.innerHTML+=`<div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;display:flex;justify-content:space-between;color:var(--success);font-weight:700;"><span>Discount (${appliedCoupon.label})</span><span>-₹${discAmt.toLocaleString('en-IN')}</span></div>`;}
  if(appliedCoupon&&appliedCoupon.type==='freeship')sb.innerHTML+=`<div style="color:var(--success);font-size:.82rem;margin-top:4px;"><i class="fa-solid fa-truck"></i> Free Shipping Applied</div>`;
  const finalTotal=total-discAmt;sb.innerHTML+=`<div style="border-top:1px solid var(--border);margin-top:8px;padding-top:8px;display:flex;justify-content:space-between;font-weight:900;font-size:1.1rem;"><span>Total:</span><span style="color:var(--primary);">₹${finalTotal.toLocaleString('en-IN')}</span></div>`;}
function selectPaymentMethod(el,m){selectedPaymentMethod=m;document.querySelectorAll('.payment-option-card').forEach(c=>c.classList.remove('selected'));el.classList.add('selected');}

async function handlePlaceOrder(e){
  e.preventDefault();const addr=document.getElementById('shipAddress').value||'123 Main St';const city=document.getElementById('shipCity').value||'Kolkata';const pin=document.getElementById('shipPincode').value||'700001';
  const oid='ORD-'+Math.floor(100000+Math.random()*900000);const dd=new Date();dd.setDate(dd.getDate()+3);const fd=dd.toLocaleDateString('en-IN',{weekday:'long',month:'short',day:'numeric'});
  let total=0;let items=[];if(activeCheckoutProduct){total=activeCheckoutProduct.price;items=[{name:activeCheckoutProduct.name,qty:1,price:activeCheckoutProduct.price}];}else{cartItems.forEach(i=>{total+=i.price*i.quantity;items.push({name:i.name,qty:i.quantity,price:i.price});});}
  let discAmt=0;if(appliedCoupon&&appliedCoupon.type==='percent')discAmt=Math.round(total*appliedCoupon.discount/100);
  const order={orderId:oid,items,total:total-discAmt,coupon:appliedCoupon?appliedCoupon.code:null,paymentMethod:selectedPaymentMethod,address:`${addr}, ${city} - ${pin}`,date:new Date().toISOString(),status:'confirmed',deliveryDate:fd};
  let orders=JSON.parse(localStorage.getItem(`aura_orders_${currentUser.email}`))||[];orders.unshift(order);localStorage.setItem(`aura_orders_${currentUser.email}`,JSON.stringify(orders));
  closeModal('checkoutModal');
  if(isFirebaseConnected&&typeof firebaseDb!=='undefined'&&currentUser&&currentUser.uid){try{await firebaseDb.collection('orders').doc(oid).set({...order,userEmail:currentUser.email,createdAt:new Date().toISOString()});}catch(err){console.warn('Firestore:',err.message);}}
  if(!activeCheckoutProduct){cartItems=[];saveCartAndWishlist();}
  appliedCoupon=null;
  document.getElementById('orderSuccessDetails').innerHTML=`<p><strong>Order:</strong> #${oid}</p><p><strong>Payment:</strong> ${selectedPaymentMethod}</p><p><strong>Address:</strong> ${addr}, ${city} - ${pin}</p><p style="color:var(--primary);font-weight:700;margin-top:6px;"><i class="fa-solid fa-truck"></i> Delivery: ${fd}</p>`;
  document.getElementById('orderSuccessModal').classList.add('active');showToast('Order placed!','success');
  addNotification('order',`📦 Order #${oid} Confirmed`,`Expected delivery: ${fd}`);
}
function closeModal(id){const e=document.getElementById(id);if(e)e.classList.remove('active');}

// ===== MY ORDERS =====
function showMyOrders(){
  ['storeCatalogView','productPageView','adminPanel'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none';});
  document.getElementById('myOrdersPanel').style.display='block';window.scrollTo({top:0,behavior:'smooth'});
  const c=document.getElementById('ordersListContainer');if(!c||!currentUser)return;
  let orders=JSON.parse(localStorage.getItem(`aura_orders_${currentUser.email}`))||[];
  if(orders.length===0){c.innerHTML='<div class="empty-state"><i class="fa-solid fa-box-open"></i><h3>No Orders Yet</h3><p>Start shopping to see your orders here.</p></div>';return;}
  const statuses=['confirmed','packed','shipped','delivered'];
  // Simulate progress
  orders.forEach(o=>{const hrs=Math.floor((Date.now()-new Date(o.date).getTime())/3600000);if(hrs>=72)o.status='delivered';else if(hrs>=48)o.status='shipped';else if(hrs>=24)o.status='packed';else o.status='confirmed';});
  c.innerHTML=orders.map(o=>{
    const stepsHtml=statuses.map((s,i)=>{const isDone=statuses.indexOf(o.status)>=i;const isAct=statuses.indexOf(o.status)===i;return `<div class="status-step ${isDone?'completed':''} ${isAct?'active':''}"><div class="status-line"></div><div class="step-dot"><i class="fa-solid fa-${['check','box','truck-fast','circle-check'][i]}"></i></div><div class="step-label">${['Confirmed','Packed','Shipped','Delivered'][i]}</div></div>`;}).join('');
    const itemsList=o.items?o.items.map(it=>`${it.name} x${it.qty}`).join(', '):'';
    return `<div class="order-card"><div class="order-card-header"><span class="order-id-badge">#${o.orderId}</span><span class="order-date">${new Date(o.date).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span></div><p style="font-size:.85rem;color:var(--text-muted);margin-bottom:4px;">${itemsList}</p><p style="font-size:.9rem;font-weight:700;">Total: <span style="color:var(--primary);">₹${(o.total||0).toLocaleString('en-IN')}</span> • ${o.paymentMethod}${o.coupon?' • Coupon: '+o.coupon:''}</p><div class="order-status-tracker">${stepsHtml}</div><p style="font-size:.82rem;color:var(--text-muted);"><i class="fa-solid fa-location-dot"></i> ${o.address}</p></div>`;
  }).join('');
}

// ===== ADMIN DASHBOARD =====
function showAdminDashboard(){
  ['storeCatalogView','productPageView','myOrdersPanel'].forEach(id=>{const e=document.getElementById(id);if(e)e.style.display='none';});
  document.getElementById('adminPanel').style.display='block';window.scrollTo({top:0,behavior:'smooth'});
  const users=JSON.parse(localStorage.getItem('aura_users'))||[];
  let allOrders=[];users.forEach(u=>{const o=JSON.parse(localStorage.getItem(`aura_orders_${u.email}`))||[];allOrders=allOrders.concat(o);});
  const totalRev=allOrders.reduce((s,o)=>s+(o.total||0),0);
  const sg=document.getElementById('adminStatsGrid');
  sg.innerHTML=[
    {icon:'fa-box-open',color:'var(--primary)',val:PRODUCTS_DATA.length,label:'Total Products'},
    {icon:'fa-receipt',color:'var(--success)',val:allOrders.length,label:'Total Orders'},
    {icon:'fa-indian-rupee-sign',color:'var(--warning)',val:`₹${totalRev.toLocaleString('en-IN')}`,label:'Total Revenue'},
    {icon:'fa-users',color:'var(--accent)',val:users.length,label:'Registered Users'}
  ].map(s=>`<div class="admin-stat-card"><div class="stat-icon" style="color:${s.color};"><i class="fa-solid ${s.icon}"></i></div><div class="stat-value">${s.val}</div><div class="stat-label">${s.label}</div></div>`).join('');
// Bar chart
  const cats=CATEGORIES_DATA.filter(c=>c.id!=='all');
  const maxCount=Math.max(...cats.map(c=>PRODUCTS_DATA.filter(p=>p.category===c.id).length),1);
  const colors=['#6366f1','#f43f5e','#10b981','#f59e0b','#38bdf8','#a855f7','#ec4899'];
  const chart=document.getElementById('adminBarChart');
  chart.innerHTML=cats.map((c,i)=>{const cnt=PRODUCTS_DATA.filter(p=>p.category===c.id).length;const h=Math.max((cnt/maxCount)*180,10);return `<div style="flex:1;text-align:center;"><div class="chart-bar" style="height:${h}px;background:${colors[i%colors.length]};margin:0 auto;position:relative;"><span class="chart-bar-value" style="color:${colors[i%colors.length]};">${cnt}</span></div><div class="chart-bar-label">${c.name}</div></div>`;}).join('');
  // Product table
  const tb=document.getElementById('adminProductTable');
  tb.innerHTML=PRODUCTS_DATA.slice(0,20).map(p=>`<tr><td><img src="${p.image}" alt="${p.name}"></td><td>${p.name}</td><td>${p.category}</td><td>₹${p.price.toLocaleString('en-IN')}</td><td><i class="fa-solid fa-star" style="color:var(--warning);"></i> ${p.rating}</td><td><button onclick="showToast('Edit feature coming soon!','info')" style="padding:4px 8px;background:var(--primary);color:white;border-radius:4px;font-size:.75rem;font-weight:700;">Edit</button></td></tr>`).join('');
}

// ===== NEWSLETTER =====
function handleNewsletterSubmit(e){e.preventDefault();const em=document.getElementById('newsletterEmail');if(!em||!em.value.trim())return;showToast(`Subscribed: ${em.value.trim()}`,'success');addNotification('system','📬 Newsletter Subscribed',`${em.value.trim()} added to mailing list.`);em.value='';}

// ===== CHATBOT (Premium Professional) =====
let geminiApiKey=localStorage.getItem('aura_gemini_key')||'';
let chatStarted = false;

function toggleChatbot(){
  const w=document.getElementById('chatbotWindow');
  const t=document.getElementById('chatbotTrigger');
  if(w){
    w.classList.toggle('active');
    w.classList.remove('minimized');
    if(t) t.style.transform = w.classList.contains('active') ? 'scale(0)' : '';
  }
}

function minimizeChatbot(){
  const w=document.getElementById('chatbotWindow');
  if(w) w.classList.toggle('minimized');
}

function toggleApiKeyInput(){
  const d=document.getElementById('apiKeySection');
  if(d) d.style.display = d.style.display==='none' ? 'block' : 'none';
  if(geminiApiKey){
    const k=document.getElementById('geminiApiKeyInput');
    if(k) k.value=geminiApiKey;
  }
}

function saveApiKey(){
  const k=document.getElementById('geminiApiKeyInput');
  geminiApiKey=k?k.value.trim():'';
  localStorage.setItem('aura_gemini_key',geminiApiKey);
  const d=document.getElementById('apiKeySection');
  if(d) d.style.display='none';
  showToast('API Key saved securely!','success');
}

function clearChatHistory(){
  chatStarted = false;
  const a=document.getElementById('chatMessages');
  const wc=document.getElementById('chatWelcomeCard');
  if(a){ a.innerHTML='<div class="chat-date-divider"><span>Today</span></div>'; a.style.display='none'; }
  if(wc) wc.style.display='flex';
  showToast('Chat history cleared','info');
}

function startChatSession(){
  if(chatStarted) return;
  chatStarted = true;
  const wc=document.getElementById('chatWelcomeCard');
  const a=document.getElementById('chatMessages');
  if(wc) wc.style.display='none';
  if(a) a.style.display='flex';
}

function getTimeString(){
  const now = new Date();
  return now.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit',hour12:true});
}

function addBotMessage(html){
  const a=document.getElementById('chatMessages');
  if(!a) return;
  const time = getTimeString();
  a.innerHTML+=`<div class="chat-bubble bot">${html}<div class="chat-bubble-time">${time}</div></div>`;
  a.scrollTop=a.scrollHeight;
}

function addUserMessage(text){
  const a=document.getElementById('chatMessages');
  if(!a) return;
  const time = getTimeString();
  a.innerHTML+=`<div class="chat-bubble user">${escapeHtml(text)}<div class="chat-bubble-time">${time}</div></div>`;
  a.scrollTop=a.scrollHeight;
}

function showTypingIndicator(){
  const ti=document.getElementById('chatTypingIndicator');
  const st=document.getElementById('chatStatusText');
  if(ti) ti.style.display='flex';
  if(st) st.textContent='● Typing...';
}

function hideTypingIndicator(){
  const ti=document.getElementById('chatTypingIndicator');
  const st=document.getElementById('chatStatusText');
  if(ti) ti.style.display='none';
  if(st) st.textContent='● Online — Ready to help';
}

function sendQuickChip(t){
  const i=document.getElementById('chatInput');
  if(i) i.value=t;
  sendChatMessage();
}

async function sendChatMessage(){
  const i=document.getElementById('chatInput');
  if(!i) return;
  const q=i.value.trim();
  if(!q) return;

  startChatSession();
  addUserMessage(q);
  i.value='';
  updateCharCount();

  showTypingIndicator();

  const delay = 600 + Math.random()*800;

  if(geminiApiKey){
    try{
      const r=await fetchGeminiResponse(q);
      hideTypingIndicator();
      addBotMessage(r);
    }catch(err){
      hideTypingIndicator();
      setTimeout(()=>{
        addBotMessage(generateAIResponse(q));
      }, delay);
    }
  } else {
    setTimeout(()=>{
      hideTypingIndicator();
      addBotMessage(generateAIResponse(q));
    }, delay);
  }
}

async function fetchGeminiResponse(p){
  const ep=`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${geminiApiKey}`;
  const systemPrompt = `You are Soumyadip AI, the friendly and professional customer support assistant for Soumyadip Mart — a premium Indian e-commerce store owned by Soumyadip Samanta. You help customers with product recommendations, order tracking, deals, and general queries. Always use INR (₹) pricing. Be warm, helpful, and concise. If asked about the owner, mention Soumyadip Samanta. Categories include Men's Fashion, Women's Fashion, Boys, Electronics, Medical, and Skin Care.`;
  const r=await fetch(ep,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:`${systemPrompt}\n\nUser: ${p}`}]}]})});
  const d=await r.json();
  if(d.candidates&&d.candidates[0]&&d.candidates[0].content) return d.candidates[0].content.parts[0].text;
  throw new Error('Bad response');
}

function generateAIResponse(q){
  const l=q.toLowerCase();

  // Greetings
  if(l.match(/^(hi|hello|hey|hola|namaste|howdy|yo)\b/))
    return `Hey there! 👋 Welcome to <strong>Soumyadip Mart</strong>! I'm your personal shopping assistant. How can I help you today?<br><br>You can ask me about:<br>🛍️ Product recommendations<br>🔥 Today's deals<br>📦 Order tracking<br>🏷️ Categories & pricing`;

  // About / Owner
  if(l.includes('soumyadip') || l.includes('owner') || l.includes('about') || l.includes('who made') || l.includes('who created'))
    return `<strong>Soumyadip Mart</strong> was created by <strong>Soumyadip Samanta</strong> 🇮🇳 — a passionate developer and entrepreneur from India.<br><br>📧 sousamanta01@gmail.com<br>📱 +91 78650 82103<br><br>Connect on <a href="https://github.com/SoumyadipSamanta" target="_blank" style="color:var(--primary);font-weight:700;">GitHub</a>, <a href="https://www.instagram.com/programmer_soumya.py/?hl=en" target="_blank" style="color:var(--primary);font-weight:700;">Instagram</a>, or <a href="https://www.linkedin.com/in/soumyadip-samanta-99a515268" target="_blank" style="color:var(--primary);font-weight:700;">LinkedIn</a>! 🚀`;

  // Electronics
  if(l.includes('phone') || l.includes('mobile') || l.includes('smartphone'))
    return `📱 Here are our top phone picks:<br><br>🔥 <strong>Flagship 5G Smartphone</strong> — ₹54,999<br>⚡ <strong>Budget 5G Phone</strong> — ₹12,999<br>📷 <strong>Camera Pro Phone</strong> — ₹34,999<br><br>All phones come with free delivery! Want me to show you more details?`;

  if(l.includes('electronics') || l.includes('laptop') || l.includes('tablet') || l.includes('headphone') || l.includes('gadget'))
    return `⚡ Our <strong>Electronics</strong> collection is loaded!<br><br>💻 Laptops from ₹29,999<br>🎧 ANC Headphones from ₹2,499<br>📱 Tablets from ₹14,999<br>⌚ Smartwatches from ₹3,999<br><br>Browse the Electronics category for all items!`;

  // Skin Care
  if(l.includes('skin') || l.includes('serum') || l.includes('sunscreen') || l.includes('moisturizer') || l.includes('face') || l.includes('cream'))
    return `✨ Our <strong>Skin Care</strong> best sellers:<br><br>🧴 <strong>10% Niacinamide Serum</strong> — ₹599<br>☀️ <strong>SPF 50 Sunscreen Gel</strong> — ₹449<br>💧 <strong>Hyaluronic Acid Moisturizer</strong> — ₹699<br>🌿 <strong>Tea Tree Face Wash</strong> — ₹349<br><br>All products are dermatologist-recommended! 🌟`;

  // Fashion
  if(l.includes('fashion') || l.includes('clothing') || l.includes('dress') || l.includes('shirt') || l.includes('trending'))
    return `👗 <strong>Trending Fashion</strong> this season:<br><br>👔 Men's Premium Shirts — from ₹799<br>👗 Women's Designer Kurtis — from ₹599<br>👦 Boys' Summer Collection — from ₹399<br>👟 Sneakers & Footwear — from ₹1,299<br><br>Check out our Men's & Women's categories! 🔥`;

  if(l.includes('women') || l.includes('saree') || l.includes('kurti') || l.includes('lehenga'))
    return `👗 <strong>Women's Collection</strong> highlights:<br><br>🥻 Silk Sarees — from ₹1,999<br>👚 Designer Kurtis — from ₹599<br>💃 Party Wear — from ₹1,499<br>👜 Handbags — from ₹899<br><br>Explore the Women's category for more! ✨`;

  if(l.includes('men') || l.includes('blazer') || l.includes('jeans') || l.includes('formal'))
    return `👔 <strong>Men's Collection</strong> picks:<br><br>🧥 Blazers & Suits — from ₹2,499<br>👖 Premium Jeans — from ₹999<br>👕 Casual T-shirts — from ₹399<br>⌚ Accessories — from ₹599<br><br>Browse our Men's Fashion category! 🔥`;

  // Medical
  if(l.includes('medical') || l.includes('medicine') || l.includes('health') || l.includes('vitamin') || l.includes('supplement'))
    return `💊 <strong>Medical & Health</strong> essentials:<br><br>🩺 Digital BP Monitor — ₹1,299<br>🌡️ Smart Thermometer — ₹499<br>💉 First Aid Kit — ₹799<br>🏋️ Multivitamins — from ₹349<br><br>All products are certified & genuine! ✅`;

  // Orders
  if(l.includes('order') || l.includes('track') || l.includes('delivery') || l.includes('shipping'))
    return `📦 <strong>Order Tracking</strong>:<br><br>1️⃣ Click your profile icon (top right)<br>2️⃣ Select "My Orders"<br>3️⃣ View real-time status & delivery updates<br><br>Standard delivery: 3-5 business days<br>Express delivery: 1-2 business days<br><br>Need help with a specific order? Tell me! 🚚`;

  // Deals / Offers
  if(l.includes('deal') || l.includes('offer') || l.includes('sale') || l.includes('discount') || l.includes('coupon') || l.includes('promo'))
    return `🔥 <strong>Today's Hot Deals</strong>:<br><br>🏷️ Use code <strong>WELCOME10</strong> for 10% off!<br>⚡ Flash Sale: Up to 40% off Electronics<br>✨ Buy 2 Get 1 Free on Skin Care<br>🎉 Free shipping on orders above ₹999<br><br>Check the catalog for more deals! 💰`;

  // Payment
  if(l.includes('payment') || l.includes('pay') || l.includes('upi') || l.includes('cod') || l.includes('card'))
    return `💳 <strong>Payment Methods</strong> we accept:<br><br>📱 UPI / GPay / PhonePe — Instant & zero fees<br>💳 Credit/Debit Cards — Visa, MasterCard, RuPay<br>🏦 Net Banking — All major banks<br>🤝 Cash on Delivery (COD)<br><br>All payments are 100% secure! 🔒`;

  // Help
  if(l.includes('help') || l.includes('support') || l.includes('contact'))
    return `🤝 <strong>Need Help?</strong><br><br>You can reach us through:<br>📧 sousamanta01@gmail.com<br>📱 +91 78650 82103<br><br>Or ask me anything right here! I'm available 24/7. 😊`;

  // Thank you
  if(l.includes('thank') || l.includes('thanks') || l.includes('appreciate'))
    return `You're welcome! 😊 Happy to help. If you need anything else, just ask!<br><br>Happy shopping at <strong>Soumyadip Mart</strong>! 🛍️`;

  // Bye
  if(l.includes('bye') || l.includes('goodbye') || l.includes('see you'))
    return `Goodbye! 👋 Thanks for chatting with <strong>Soumyadip AI</strong>. Have an amazing day!<br><br>Come back anytime — I'm always here to help! 🌟`;

  // Return / Refund
  if(l.includes('return') || l.includes('refund') || l.includes('exchange') || l.includes('cancel'))
    return `🔄 <strong>Returns & Refunds</strong>:<br><br>📋 7-day easy return policy<br>💰 Full refund within 5-7 business days<br>🔄 Free exchange on defective items<br>❌ Cancel within 24 hours of placing order<br><br>Contact support for assistance! 📧`;

  // Default fallback
  return `Thanks for your message! 😊 Here's what I can help with:<br><br>🛍️ <strong>Product recommendations</strong> — Ask about any category<br>🔥 <strong>Deals & offers</strong> — Today's discounts<br>📦 <strong>Order tracking</strong> — Check delivery status<br>💳 <strong>Payment help</strong> — Supported methods<br>🔄 <strong>Returns</strong> — Return & refund policy<br><br>Try asking something specific, like "Best phones under ₹30,000"!`;
}

function updateCharCount(){
  const i=document.getElementById('chatInput');
  const c=document.getElementById('chatCharCount');
  if(i && c){
    const len = i.value.length;
    c.textContent = len > 0 ? `${len}/500` : '';
  }
}

// Attach char count listener
document.addEventListener('DOMContentLoaded',()=>{
  const ci=document.getElementById('chatInput');
  if(ci) ci.addEventListener('input',updateCharCount);
});

function escapeHtml(s){return s.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}

// ===== HERO VIDEO =====
function toggleHeroVideoSound(){const v=document.getElementById('heroBgVideo'),ic=document.getElementById('heroSoundIcon');if(!v)return;v.muted=!v.muted;if(ic)ic.className=v.muted?'fa-solid fa-volume-xmark':'fa-solid fa-volume-high';}

// ===== TOAST =====
function showToast(msg,type='info'){const c=document.getElementById('toastContainer');if(!c)return;const t=document.createElement('div');t.className=`toast toast-${type}`;const icons={success:'fa-circle-check',warning:'fa-triangle-exclamation',info:'fa-circle-info'};t.innerHTML=`<i class="fa-solid ${icons[type]||'fa-circle-info'}"></i> <span>${msg}</span>`;c.appendChild(t);setTimeout(()=>{t.style.opacity='0';t.style.transform='translateY(-10px)';t.style.transition='all .3s';setTimeout(()=>t.remove(),300);},3000);}
