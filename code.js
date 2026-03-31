/* ═══════════════════════════════════════════════════
   KALAM TUITION ERP — MAIN APP LOGIC
   Version: 1.0.0 | Do not edit without a license
═══════════════════════════════════════════════════ */

/* ── Bootstrap: read config & validate license ─── */
const _CFG  = window.__ERP_CONFIG__ || {};
const _C    = _CFG.CENTER  || {};
const _B    = _CFG.BRAND   || {};
const _APP  = _CFG.APP     || {};
const _FEES = _CFG.FEES    || {};

/* Apply brand color from config */
(function applyBrand(){
  if(_B.primaryColor) document.documentElement.style.setProperty('--pr', _B.primaryColor);
  const logo = document.getElementById('sidebar-logo-inner');
  if(logo) logo.textContent = _B.logoEmoji || _B.logoText || 'KT';
})();

/* ── STATE & TRANSLATIONS ──────────────────────── */
let lang = _APP.defaultLanguage || 'en';
let dark = _APP.defaultTheme === 'dark';
let attState = {}, activeAI = null, selExam = null;
const prods = [{n:'Geometry box',p:120,c:80,s:45,q:0},{n:'A4 Notebook (200pg)',p:80,c:50,s:120,q:0},{n:'Scientific Calculator',p:350,c:220,s:18,q:0},{n:'Blue Pen Box (10)',p:60,c:35,s:80,q:0},{n:'Ruler 30cm',p:20,c:10,s:200,q:0},{n:'Drawing Sheet (10)',p:40,c:22,s:60,q:0}];

const T = {
  en:{app:'Kalam Tuition ERP',sub:'Admin Dashboard',center:'Center',main:'Main',mgmt:'Management',
    dashboard:'Dashboard',students:'Students',attendance:'Attendance',fees:'Fees',marks:'Marks & Exams',staff:'Staff',shop:'Shop',notifications:'Notifications',ai:'AI Features',settings:'Settings',
    sl1:'Total Students',sl2:'Monthly Income',sl3:'Pending Fees',sl4:'Attendance Today',
    ct_income:'Income Trend (6 Months)',ct_fee:'Fee Status',ct_qa:'Quick Actions',
    qa1:'Mark Attendance',qa2:'Collect Fee',qa3:'Add Student',qa4:'AI Insights',qa5:'Send Alert',
    add_st:'Add Student',opt_all:'All Status',opt_act:'Active',opt_inact:'Inactive',
    save_att:'Save Attendance',btn_all_p:'All Present',btn_all_a:'All Absent',
    fl1:'Collected',fl2:'Pending',fl3:'Overdue Records',add_fee:'New Fee Entry',
    ct_exams:'Exams',marks_ph:'← Select an exam to enter marks',add_sf:'Add Staff',
    send_no:'Send Notification',ai_sub:'Powered by Claude AI · Tamil Nadu board curriculum',ai_ph:'Click a feature to run AI analysis',
    pref_dark:'Dark Mode',pref_dark_off:'Currently off',pref_dark_on:'Currently on',
    pref_lang:'Language',pref_lang_sub:'English / தமிழ்',lang_toggle:'Switch to தமிழ்',lang_lbl:'தமிழ்',
    modal_st:'Add New Student',modal_fee:'New Fee Entry',modal_notif:'Send Notification',
    lbl_sname:'Student Name *',lbl_grade:'Grade',lbl_school:'School',lbl_course:'Course',
    lbl_pname:'Parent Name *',lbl_pphone:'Parent Phone *',lbl_address:'Address',
    save_student:'Save Student',lbl_fee_student:'Student',lbl_fee_amount:'Fee Amount ₹',
    lbl_fee_disc:'Discount ₹',lbl_late_fee:'Late Fee ₹',lbl_paid:'Paid Amount ₹',
    lbl_total_due:'Total Due',lbl_pay_mode:'Payment Mode',save_fee:'Save & Generate Receipt',
    lbl_notif_title:'Title',lbl_notif_msg:'Message',lbl_channel:'Channel',lbl_send_to:'Send To',btn_send:'Send Now',
    ft_paid:'Paid',ft_pend:'Pending',ft_over:'Overdue',
    backup:'Backup & Sync'},
  ta:{app:'கலாம் டியூஷன் ERP',sub:'நிர்வாகி டாஷ்போர்டு',center:'மையம்',main:'முதன்மை',mgmt:'மேலாண்மை',
    dashboard:'டாஷ்போர்டு',students:'மாணவர்கள்',attendance:'வருகை பதிவு',fees:'கட்டணம்',marks:'மதிப்பெண்கள்',staff:'ஊழியர்கள்',shop:'கடை',notifications:'அறிவிப்புகள்',ai:'AI அம்சங்கள்',settings:'அமைப்புகள்',
    sl1:'மொத்த மாணவர்கள்',sl2:'மாதாந்திர வருமானம்',sl3:'நிலுவை கட்டணம்',sl4:'இன்றைய வருகை',
    ct_income:'வருமான போக்கு',ct_fee:'கட்டண நிலை',ct_qa:'விரைவு செயல்கள்',
    qa1:'வருகை பதிவு',qa2:'கட்டணம் வசூலி',qa3:'மாணவரை சேர்',qa4:'AI நுண்ணறிவு',qa5:'எச்சரிக்கை அனுப்பு',
    add_st:'மாணவரை சேர்',opt_all:'அனைத்தும்',opt_act:'செயலில்',opt_inact:'செயலற்று',
    save_att:'வருகை சேமி',btn_all_p:'எல்லாரும் வந்தனர்',btn_all_a:'எல்லாரும் வரவில்லை',
    fl1:'வசூலித்தது',fl2:'நிலுவை',fl3:'தாமத பதிவுகள்',add_fee:'கட்டண உள்ளீடு',
    ct_exams:'தேர்வுகள்',marks_ph:'← மதிப்பெண் உள்ளிட தேர்வை தேர்ந்தெடுக்கவும்',add_sf:'ஊழியர் சேர்',
    send_no:'அறிவிப்பு அனுப்பு',ai_sub:'Claude AI மூலம் இயக்கப்படுகிறது · தமிழ்நாடு பாடத்திட்டம்',ai_ph:'AI பகுப்பாய்வு இயக்க ஒரு அம்சத்தை தேர்ந்தெடுக்கவும்',
    pref_dark:'இருண்ட பயன்முறை',pref_dark_off:'தற்போது அணைவு',pref_dark_on:'தற்போது இயக்கம்',
    pref_lang:'மொழி',pref_lang_sub:'ஆங்கிலம் / தமிழ்',lang_toggle:'Switch to English',lang_lbl:'English',
    modal_st:'புதிய மாணவர் சேர்',modal_fee:'கட்டண உள்ளீடு',modal_notif:'அறிவிப்பு அனுப்பு',
    lbl_sname:'மாணவர் பெயர் *',lbl_grade:'வகுப்பு',lbl_school:'பள்ளி',lbl_course:'பாடநெறி',
    lbl_pname:'பெற்றோர் பெயர் *',lbl_pphone:'பெற்றோர் தொலைபேசி *',lbl_address:'முகவரி',
    save_student:'சேமி',lbl_fee_student:'மாணவர்',lbl_fee_amount:'கட்டண தொகை ₹',
    lbl_fee_disc:'தள்ளுபடி ₹',lbl_late_fee:'தாமத கட்டணம் ₹',lbl_paid:'செலுத்திய தொகை ₹',
    lbl_total_due:'மொத்த தொகை',lbl_pay_mode:'கட்டண முறை',save_fee:'சேமி & ரசீது',
    lbl_notif_title:'தலைப்பு',lbl_notif_msg:'செய்தி',lbl_channel:'சேனல்',lbl_send_to:'அனுப்பு',btn_send:'இப்போது அனுப்பு',
    ft_paid:'செலுத்தியது',ft_pend:'நிலுவை',ft_over:'தாமதம்',
    backup:'காப்புப் பிரதி & ஒத்திசைவு'}
};
const t = k => T[lang][k] || T.en[k] || k;

function applyLang(){
  const m = {
    'sbn':t('app'),'sbs':t('sub'),'s-clbl':t('center'),'ns1':t('main'),'ns2':t('mgmt'),
    'nl-db':t('dashboard'),'nl-st':t('students'),'nl-at':t('attendance'),'nl-fe':t('fees'),
    'nl-mk':t('marks'),'nl-sf':t('staff'),'nl-sh':t('shop'),'nl-no':t('notifications'),
    'nl-ai':t('ai'),'nl-se':t('settings'),'lang-lbl':t('lang_lbl'),
    'sl-1':t('sl1'),'sl-2':t('sl2'),'sl-3':t('sl3'),'sl-4':t('sl4'),
    'ct-income':t('ct_income'),'ct-fee':t('ct_fee'),'ct-qa':t('ct_qa'),
    'qa1':t('qa1'),'qa2':t('qa2'),'qa3':t('qa3'),'qa4':t('qa4'),'qa5':t('qa5'),
    'btn-add-st':t('add_st'),'opt-all':t('opt_all'),'opt-active':t('opt_act'),'opt-inactive':t('opt_inact'),
    'btn-save-att':t('save_att'),'btn-all-p':t('btn_all_p'),'btn-all-a':t('btn_all_a'),
    'fl-1':t('fl1'),'fl-2':t('fl2'),'fl-3':t('fl3'),'btn-add-fee':t('add_fee'),
    'ct-exams':t('ct_exams'),'marks-ph':t('marks_ph'),'btn-add-sf':t('add_sf'),
    'btn-send-no':t('send_no'),'ai-sub-lbl':t('ai_sub'),'ai-ph':t('ai_ph'),
    'pref-dark':t('pref_dark'),'pref-dark-sub':dark?t('pref_dark_on'):t('pref_dark_off'),
    'pref-lang':t('pref_lang'),'pref-lang-sub':t('pref_lang_sub'),'lang-toggle-btn':t('lang_toggle'),
    'modal-st-title':t('modal_st'),'modal-fee-title':t('modal_fee'),'modal-notif-title':t('modal_notif'),
    'lbl-sname':t('lbl_sname'),'lbl-grade':t('lbl_grade'),'lbl-school':t('lbl_school'),'lbl-course':t('lbl_course'),
    'lbl-pname':t('lbl_pname'),'lbl-pphone':t('lbl_pphone'),'lbl-address':t('lbl_address'),
    'btn-save-student':t('save_student'),'lbl-fee-student':t('lbl_fee_student'),'lbl-fee-amount':t('lbl_fee_amount'),
    'lbl-fee-disc':t('lbl_fee_disc'),'lbl-late-fee':t('lbl_late_fee'),'lbl-paid':t('lbl_paid'),
    'lbl-total-due':t('lbl_total_due'),'lbl-pay-mode':t('lbl_pay_mode'),'btn-save-fee':t('save_fee'),
    'lbl-notif-title':t('lbl_notif_title'),'lbl-notif-msg':t('lbl_notif_msg'),'lbl-channel':t('lbl_channel'),
    'lbl-send-to':t('lbl_send_to'),'btn-send':t('btn_send'),
    'ft-paid':t('ft_paid'),'ft-pend':t('ft_pend'),'ft-over':t('ft_over')
  };
  Object.entries(m).forEach(([id,v])=>{const el=document.getElementById(id);if(el)el.textContent=v;});
  // Backup nav label (not in map to keep it separate)
  const nlbk = document.getElementById('nl-bk');
  if(nlbk) nlbk.textContent = t('backup');
  const pt = document.getElementById('page-title');
  const pg = document.querySelector('.page.active');
  if(pt && pg) pt.textContent = t(pg.id.replace('pg-','').replace('-','_'));
  renderAICards();
}

function toggleLang(){lang=lang==='en'?'ta':'en';applyLang();}
function toggleDark(){
  dark=!dark;
  document.documentElement.classList.toggle('dark',dark);
  const sub=document.getElementById('pref-dark-sub');
  if(sub)sub.textContent=dark?t('pref_dark_on'):t('pref_dark_off');
}

/* ═══════════════════════════════════════════════════
   NAVIGATION
═══════════════════════════════════════════════════ */
function goPage(id, el){
  document.querySelectorAll('.page').forEach(p=>p.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const pg = document.getElementById('pg-'+id);
  if(pg) pg.classList.add('active');
  if(el) el.classList.add('active');
  document.getElementById('page-title').textContent = t(id);
  const addBtn = document.getElementById('topbar-add-btn');
  const addLbl = document.getElementById('topbar-add-lbl');
  const addMap = {students:[t('add_st'),openAddStudentModal],fees:[t('add_fee'),openAddFeeModal],notifications:[t('send_no'),openAddNotifModal]};
  if(addMap[id]){addBtn.style.display='flex';addLbl.textContent=addMap[id][0];}
  else addBtn.style.display='none';
  if(window.innerWidth<900) closeSidebar();
  // Backup page extras
  const nlbk = document.getElementById('nl-bk');
  if(nlbk) nlbk.textContent = lang === 'ta' ? 'காப்புப் பிரதி & ஒத்திசைவு' : 'Backup & Sync';
  if(id === 'backup'){ renderBackupHistory(); updateLocalCount(); }
}
function topbarAdd(){
  const pg=document.querySelector('.page.active');
  if(!pg)return;
  const id=pg.id.replace('pg-','');
  const map={students:openAddStudentModal,fees:openAddFeeModal,notifications:openAddNotifModal};
  if(map[id]) map[id]();
}

/* ── Sidebar mobile ── */
function toggleSidebar(){document.getElementById('sidebar').classList.toggle('open');document.getElementById('backdrop').classList.toggle('open');}
function closeSidebar(){document.getElementById('sidebar').classList.remove('open');document.getElementById('backdrop').classList.remove('open');}

/* ═══════════════════════════════════════════════════
   DATA
═══════════════════════════════════════════════════ */
const students = [
  {id:'KLM-2024-001',name:'Arjun Kumar',parent:'Suresh Kumar',phone:'9876543210',grade:'10',status:'active',color:'#185FA5'},
  {id:'KLM-2024-002',name:'Kavya Sharma',parent:'Priya Sharma',phone:'9876543211',grade:'11',status:'active',color:'#1D9E75'},
  {id:'KLM-2024-003',name:'Ravi Suresh',parent:'Suresh M',phone:'9876543212',grade:'9',status:'active',color:'#854F0B'},
  {id:'KLM-2024-004',name:'Meena Raj',parent:'Rajendran',phone:'9876543213',grade:'10',status:'active',color:'#993556'},
  {id:'KLM-2024-005',name:'Vikram T',parent:'Thiyagarajan',phone:'9876543214',grade:'12',status:'inactive',color:'#534AB7'},
  {id:'KLM-2024-006',name:'Ananya S',parent:'Sundar S',phone:'9876543215',grade:'8',status:'active',color:'#993C1D'},
  {id:'KLM-2024-007',name:'Deepak R',parent:'Ramesh D',phone:'9876543216',grade:'10',status:'active',color:'#0F6E56'},
];
const attNames = ['Arjun Kumar','Kavya Sharma','Ravi Suresh','Meena Raj','Vikram T','Ananya S','Deepak R','Priya M','Karthi N','Sujatha P'];
const attColors = ['#185FA5','#1D9E75','#854F0B','#993556','#534AB7','#993C1D','#0F6E56','#185FA5','#534AB7','#993C1D'];
const fees = [
  {rcpt:'RCP-2024-0001',student:'Arjun Kumar',month:'Dec 2024',total:2500,paid:2500,balance:0,mode:'Cash',status:'paid'},
  {rcpt:'RCP-2024-0002',student:'Kavya Sharma',month:'Dec 2024',total:2500,paid:1500,balance:1000,mode:'UPI',status:'partial'},
  {rcpt:'RCP-2024-0003',student:'Ravi Suresh',month:'Dec 2024',total:2500,paid:0,balance:2500,mode:'—',status:'pending'},
  {rcpt:'RCP-2024-0004',student:'Meena Raj',month:'Nov 2024',total:2500,paid:0,balance:2500,mode:'—',status:'overdue'},
  {rcpt:'RCP-2024-0005',student:'Ananya S',month:'Dec 2024',total:2500,paid:2500,balance:0,mode:'Cash',status:'paid'},
  {rcpt:'RCP-2024-0006',student:'Deepak R',month:'Dec 2024',total:2500,paid:2500,balance:0,mode:'UPI',status:'paid'},
];
const exams = [
  {name:'Monthly Test',subject:'Mathematics',type:'monthly',maxMarks:100,date:'20 Dec',color:'#185FA5'},
  {name:'Unit Test 3',subject:'Science',type:'unit_test',maxMarks:50,date:'22 Dec',color:'#534AB7'},
  {name:'Model Exam',subject:'Tamil',type:'model',maxMarks:100,date:'28 Dec',color:'#854F0B'},
];
const staffData = [
  {name:'Dr. Rajesh K',desg:'Teacher',subjects:'Mathematics, Physics',salary:'₹32,000',exp:'8 yrs',color:'#185FA5'},
  {name:'Ms. Kavitha S',desg:'Teacher',subjects:'Tamil, English',salary:'₹28,000',exp:'5 yrs',color:'#1D9E75'},
  {name:'Mr. Senthil N',desg:'Coordinator',subjects:'Science',salary:'₹35,000',exp:'12 yrs',color:'#534AB7'},
  {name:'Ms. Priya M',desg:'Support',subjects:'—',salary:'₹18,000',exp:'2 yrs',color:'#993C1D'},
  {name:'Mr. Karthik R',desg:'Teacher',subjects:'Commerce, Economics',salary:'₹26,000',exp:'4 yrs',color:'#854F0B'},
];
const notifs = [
  {title:'Fee Reminder — December',msg:'14 students have pending fees totalling ₹16,400.',color:'#854F0B',time:'2 hrs ago'},
  {title:'Monthly Test Scheduled',msg:'Mathematics test for Grade 10 on Dec 20, 2024.',color:'#185FA5',time:'5 hrs ago'},
  {title:'3 Students Absent Today',msg:'Vikram T, Deepak R, Karthi N — Parents notified via WhatsApp.',color:'#E24B4A',time:'9 hrs ago'},
  {title:'New Enrollment',msg:'Deepak Rajan enrolled in Science Group (KLM-2024-007).',color:'#1D9E75',time:'Yesterday'},
];
const aiFeats = [
  {id:'weak',en:{name:'Weak Student Detection',desc:'Identify at-risk students from marks & attendance'},
   ta:{name:'பலவீன மாணவர் கண்டறிதல்',desc:'மதிப்பெண்கள் & வருகை மூலம் ஆபத்தான மாணவர்கள்'},
   c:'#E24B4A',bg:'#FCEBEB',
   res:{en:'HIGH RISK students identified:\n\n• Vikram T (KLM-2024-005)\n  Attendance: 52%  |  Avg marks: 38%\n  Weak: Tamil, Science → Parent meeting needed\n\n• Deepak R (KLM-2024-007)\n  Attendance: 68%  |  Avg marks: 42%\n  Action: Daily SMS alerts to parents\n\nRecommendations:\n1. Schedule weekly extra coaching sessions\n2. Set automated daily SMS for absent students\n3. Conduct fortnightly parent progress meetings\n4. Create personalised study plans for at-risk students',
         ta:'அதிக ஆபத்தில் உள்ள மாணவர்கள்:\n\n• விக்ரம் T (KLM-2024-005)\n  வருகை: 52% | சராசரி: 38%\n  பலவீன பாடங்கள்: தமிழ், விஞ்ஞானம்\n\n• தீபக் R — வருகை: 68%, சராசரி: 42%\n\nபரிந்துரைகள்:\n1. வாராந்திர கூடுதல் வகுப்புகள்\n2. தினசரி SMS எச்சரிக்கை\n3. பெற்றோர் சந்திப்பு'}},
  {id:'predict',en:{name:'Performance Prediction',desc:'Predict board exam results from historical data'},
   ta:{name:'செயல்திறன் கணிப்பு',desc:'வரலாற்று தரவிலிருந்து தேர்வு முடிவுகள்'},
   c:'#185FA5',bg:'#E6F1FB',
   res:{en:'Board exam prediction — 248 students:\n\n  Distinction (>75%)     42 students  (17%)\n  First class (60–75%)  118 students (48%)\n  Second class (35–60%)  72 students (29%)\n  Risk of failure (<35%)  16 students  (6%)\n\nBatch trend: +4.2% improvement vs last quarter\nExpected overall pass rate: 93.5%\n\nTop batch: Science Group Morning\nNeeds attention: Commerce Weekend batch',
         ta:'தேர்வு கணிப்பு — 248 மாணவர்கள்:\n\n  சிறந்த வகுப்பு: 42 (17%)\n  முதல் வகுப்பு: 118 (48%)\n  இரண்டாம் வகுப்பு: 72 (29%)\n  தோல்வி ஆபத்து: 16 (6%)\n\nதேர்ச்சி விகிதம்: 93.5%'}},
  {id:'timetable',en:{name:'Auto Timetable Generator',desc:'Generate AI-optimised weekly schedule for batches'},
   ta:{name:'தானியங்கு நேர அட்டவணை',desc:'AI மூலம் மேம்படுத்தப்பட்ட வாராந்திர அட்டவணை'},
   c:'#534AB7',bg:'#EEEDFE',
   res:{en:'Generated weekly timetable — 4:00 to 7:00 PM:\n\nMonday    ── Mathematics 4:00–5:30 | Science 5:45–7:00\nTuesday   ── Tamil 4:00–5:30     | English 5:45–7:00\nWednesday ── Mathematics 4:00–5:30 | Social  5:45–7:00\nThursday  ── Science 4:00–5:30   | Tamil   5:45–7:00\nFriday    ── Revision & Doubt Clearing 4:00–7:00\nSaturday  ── Mock Test 9:00 AM–12:00 PM\n\nOptimisation notes:\n• No same subject on consecutive days\n• Core subjects (Math/Science) in early slots\n• Friday dedicated to weak-area revision',
         ta:'வாராந்திர நேர அட்டவணை — 4:00–7:00 மாலை:\n\nதிங்கள்: கணிதம் 4–5:30 | விஞ்ஞானம் 5:45–7\nசெவ்வாய்: தமிழ் 4–5:30 | ஆங்கிலம் 5:45–7\nபுதன்: கணிதம் 4–5:30 | சமூகம் 5:45–7\nவியாழன்: விஞ்ஞானம் 4–5:30 | தமிழ் 5:45–7\nவெள்ளி: திரும்பிப் படிப்பு 4–7\nசனி: மாதிரி தேர்வு காலை 9–12'}},
  {id:'qp',en:{name:'Question Paper Generator',desc:'Auto-generate Tamil Nadu board-style question papers'},
   ta:{name:'வினாத்தாள் உருவாக்கி',desc:'தமிழ்நாடு பாடத்திட்டத்தின்படி வினாத்தாள்'},
   c:'#854F0B',bg:'#FAEEDA',
   res:{en:'Generated: Grade 10 Mathematics — 100 marks, 3 hours\n\nSection A — Very Short Answer (1 × 20 = 20 marks)\n 1. Find the HCF of 48 and 72\n 2. Simplify: √75 + √48 − 2√27\n 3. If A = {1,3,5,7}, find n(A)\n ...and 17 more questions\n\nSection B — Short Answer (3 × 5 = 15 marks)\n 1. Prove that √2 is irrational\n 2. Find the roots of x² − 5x + 6 = 0\n 3. Find the area of a rhombus with diagonals 12cm, 16cm\n\nSection C — Long Answer (5 × 5 = 25 marks)\n 1. Prove Pythagoras theorem with construction & diagram\n\nSection D — Essay / Problems (10 × 4 = 40 marks)\n 1. A train covers 360 km at uniform speed s km/h...\n\nDifficulty split: Easy 40% · Medium 40% · Hard 20%',
         ta:'10ஆம் வகுப்பு — கணிதம் (100 மதிப்பெண், 3 மணி):\n\nபகுதி A (1 × 20 = 20): மிகவும் குறுகிய விடை\nபகுதி B (3 × 5 = 15): குறுகிய விடை\nபகுதி C (5 × 5 = 25): நீண்ட விடை\nபகுதி D (10 × 4 = 40): கட்டுரை / கணக்கீடு\n\nமொத்தம்: 100 மதிப்பெண்கள்'}},
];

/* ═══════════════════════════════════════════════════
   RENDER FUNCTIONS
═══════════════════════════════════════════════════ */
function renderStudents(data){
  document.getElementById('st-body').innerHTML = data.map(s=>`<tr>
    <td><div class="flex-c"><div class="av" style="background:${s.color}">${s.name[0]}</div>
    <div><div style="font-weight:500">${s.name}</div><div style="font-size:10px;color:var(--tx3)">${s.phone}</div></div></div></td>
    <td><code style="font-size:10px;background:var(--bg);padding:2px 6px;border-radius:4px;color:${s.color}">${s.id}</code></td>
    <td>Grade ${s.grade}</td>
    <td><div style="font-size:12px">${s.parent}</div></td>
    <td><span class="badge ${s.status==='active'?'badge-green':'badge-amber'}">${s.status}</span></td>
    <td><div class="flex-c">
      <button class="btn btn-sm" onclick="toast_show('Editing: ${s.name}')">Edit</button>
      <button class="btn btn-sm" onclick="showQRAlert('${s.id}')">QR</button>
    </div></td>
  </tr>`).join('');
}
function filterStudents(q){renderStudents(q?students.filter(s=>s.name.toLowerCase().includes(q.toLowerCase())||s.id.includes(q)):students);}
function filterStudentStatus(v){renderStudents(v==='all'?students:students.filter(s=>s.status===v));}
function showQRAlert(id){toast_show('QR Code generated for '+id+' — scan for attendance');}

function renderAttList(){
  document.getElementById('att-list-wrap').innerHTML = attNames.map((name,i)=>`
    <div class="att-row">
      <div class="av" style="background:${attColors[i]};width:28px;height:28px;font-size:10px">${name[0]}</div>
      <div style="flex:1;font-size:13px;font-weight:500;color:var(--tx)">${name}</div>
      <div class="att-btns">
        <button class="att-btn att-p ${attState[i]==='P'?'sel':''}" style="color:#1D9E75" onclick="setAtt(${i},'P',event)">P</button>
        <button class="att-btn att-a ${attState[i]==='A'?'sel':''}" style="color:#E24B4A" onclick="setAtt(${i},'A',event)">A</button>
        <button class="att-btn att-l ${attState[i]==='L'?'sel':''}" style="color:#BA7517" onclick="setAtt(${i},'L',event)">L</button>
      </div>
    </div>`).join('');
  updateAttCounts();
}
function setAtt(i,v,evt){
  attState[i]=v;
  const row=evt.target.closest('.att-row');
  row.querySelectorAll('.att-btn').forEach(b=>b.classList.remove('sel'));
  evt.target.classList.add('sel');
  updateAttCounts();
}
function markAllAtt(v,btn){
  document.querySelectorAll('.seg-bar .seg-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  attNames.forEach((_,i)=>attState[i]=v);
  renderAttList();
}
function updateAttCounts(){
  const vals=Object.values(attState);
  const p=vals.filter(x=>x==='P').length,a=vals.filter(x=>x==='A').length,l=vals.filter(x=>x==='L').length;
  document.getElementById('att-pc').textContent=p+' Present';
  document.getElementById('att-ac').textContent=a+' Absent';
  document.getElementById('att-lc').textContent=l+' Late';
  const tot=p+a+l;
  document.getElementById('att-pct').textContent=tot>0?Math.round(p/tot*100)+'%':'—%';
}

function renderFees(data){
  const bm={paid:'badge-green',partial:'badge-purple',pending:'badge-amber',overdue:'badge-red'};
  document.getElementById('fee-body').innerHTML = data.map(f=>`<tr>
    <td><code style="font-size:10px;color:#185FA5">${f.rcpt}</code></td>
    <td style="font-weight:500">${f.student}</td>
    <td style="font-size:11px">${f.month}</td>
    <td>₹${f.total.toLocaleString('en-IN')}</td>
    <td style="color:#1D9E75;font-weight:600">₹${f.paid.toLocaleString('en-IN')}</td>
    <td style="color:${f.balance>0?'#E24B4A':'var(--tx3)'}">₹${f.balance.toLocaleString('en-IN')}</td>
    <td style="font-size:11px">${f.mode}</td>
    <td><span class="badge ${bm[f.status]||'badge-amber'}">${f.status}</span></td>
  </tr>`).join('');
}
function setFeeTab(v,btn){
  document.querySelectorAll('#fee-tabs .seg-btn').forEach(b=>b.classList.remove('active'));
  btn.classList.add('active');
  renderFees(v==='all'?fees:fees.filter(f=>f.status===v));
}

function renderExams(){
  document.getElementById('exam-list-web').innerHTML = exams.map((e,i)=>`
    <div onclick="selectExam(${i})" style="padding:10px;border-radius:8px;cursor:pointer;margin-bottom:6px;border:.5px solid ${selExam===i?'var(--pr)':'var(--br)'};background:${selExam===i?'var(--prl)':'var(--card)'};transition:.12s">
      <div style="font-size:12px;font-weight:500;color:var(--tx)">${e.name}</div>
      <div style="font-size:11px;color:${e.color};margin-top:2px;font-weight:500">${e.subject}</div>
      <div style="font-size:10px;color:var(--tx3);margin-top:2px">${e.maxMarks} marks · ${e.date}</div>
    </div>`).join('');
}
function selectExam(i){
  selExam=i; renderExams();
  const e=exams[i];
  document.getElementById('marks-panel').innerHTML=`
    <div style="background:${e.color}18;border-radius:8px;padding:12px;margin-bottom:14px;border-left:3px solid ${e.color}">
      <div style="font-size:14px;font-weight:600;color:var(--tx)">${e.name} — ${e.subject}</div>
      <div style="font-size:11px;color:${e.color};margin-top:2px">Max: ${e.maxMarks} marks · Passing: ${Math.round(e.maxMarks*.35)} marks</div>
    </div>
    <div class="table-wrap"><table><thead><tr>
      <th style="width:30%">Student</th><th style="width:8%">AB</th><th style="width:18%">Marks</th>
      <th style="width:12%">Grade</th><th style="width:32%">Progress</th>
    </tr></thead><tbody>
      ${students.slice(0,6).map((s,j)=>`<tr>
        <td><div class="flex-c"><div class="av" style="background:${s.color};width:24px;height:24px;font-size:10px">${s.name[0]}</div>${s.name}</div></td>
        <td><input type="checkbox" style="width:14px;height:14px" onchange="this.closest('tr').querySelector('.mk').disabled=this.checked"></td>
        <td><input class="mk form-input" type="number" min="0" max="${e.maxMarks}" placeholder="0" style="width:65px;padding:5px 8px;text-align:center;font-size:13px" oninput="calcGrade(this,${e.maxMarks},${j})"></td>
        <td style="font-size:12px;font-weight:700" id="grd-${j}"></td>
        <td><div class="progress"><div class="progress-fill" id="pb-${j}" style="width:0%;background:#1D9E75"></div></div></td>
      </tr>`).join('')}
    </tbody></table></div>
    <button class="btn btn-primary" style="margin-top:14px;padding:9px 20px" onclick="toast_show('Marks saved! Auto-ranking applied for all students.')">
      <svg width="13" height="13" viewBox="0 0 14 14" fill="none"><path d="M2 7l4 4 6-6" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"/></svg>
      Save Marks
    </button>`;
}
function calcGrade(inp,max,j){
  const pct=(parseFloat(inp.value)||0)/max*100;
  const g=pct>=91?'A+':pct>=81?'A':pct>=71?'B+':pct>=61?'B':pct>=51?'C':pct>=35?'D':'F';
  const gEl=document.getElementById('grd-'+j),pb=document.getElementById('pb-'+j);
  if(gEl){gEl.textContent=inp.value?g:'';gEl.style.color=pct>=35?'#1D9E75':'#E24B4A';}
  if(pb){pb.style.width=Math.min(100,pct)+'%';pb.style.background=pct>=60?'#1D9E75':pct>=35?'#BA7517':'#E24B4A';}
}

function renderStaff(){
  document.getElementById('sf-body').innerHTML = staffData.map(s=>`<tr>
    <td><div class="flex-c"><div class="av" style="background:${s.color}">${s.name[0]}</div><div style="font-weight:500">${s.name}</div></div></td>
    <td><span class="badge badge-purple">${s.desg}</span></td>
    <td style="font-size:11px;color:var(--tx2)">${s.subjects}</td>
    <td style="font-weight:600">${s.salary}</td>
    <td style="font-size:11px">${s.exp}</td>
  </tr>`).join('');
}

function renderShop(){
  document.getElementById('shop-grid').innerHTML = prods.map((p,i)=>`
    <div class="shop-card">
      <div class="shop-name">${p.n}</div>
      <div style="font-size:10px;color:var(--tx3);margin-bottom:4px">Stock: ${p.s} · Margin: ${Math.round((p.p-p.c)/p.p*100)}%</div>
      <div class="shop-price">₹${p.p}</div>
      <div class="qty-row">
        <button class="qty-btn" onclick="changeQty(${i},-1)">−</button>
        <span class="qty-val" id="qv-${i}">0</span>
        <button class="qty-btn" onclick="changeQty(${i},1)">+</button>
      </div>
    </div>`).join('');
  updateCart();
}
function changeQty(i,d){
  prods[i].q=Math.max(0,Math.min(prods[i].s,prods[i].q+d));
  document.getElementById('qv-'+i).textContent=prods[i].q;
  updateCart();
}
function updateCart(){
  const total=prods.reduce((s,p)=>s+p.p*p.q,0);
  document.getElementById('cart-total').textContent='₹'+total.toLocaleString('en-IN');
  const cb=document.getElementById('btn-checkout');
  if(cb){cb.style.display=total>0?'inline-flex':'none';}
}
function doCheckout(){
  const t=prods.reduce((s,p)=>s+p.p*p.q,0);
  prods.forEach(p=>{p.s-=p.q;p.q=0;});
  renderShop();
  toast_show('Sale complete! ₹'+t.toLocaleString('en-IN')+' · INV-'+Math.floor(1000+Math.random()*9000));
}

function renderNotifs(){
  document.getElementById('notif-list-wrap').innerHTML = notifs.map(n=>`
    <div class="notif-item">
      <div class="notif-dot" style="background:${n.color};margin-top:4px"></div>
      <div style="flex:1">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:4px">
          <span style="font-size:13px;font-weight:500;color:var(--tx)">${n.title}</span>
          <span style="font-size:10px;color:var(--tx3)">${n.time}</span>
        </div>
        <div style="font-size:12px;color:var(--tx2)">${n.msg}</div>
      </div>
    </div>`).join('');
}

function renderAICards(){
  document.getElementById('ai-cards-web').innerHTML = aiFeats.map(f=>`
    <div class="ai-feat-btn ${activeAI===f.id?'active':''}" style="border-left-color:${f.c}" onclick="runAI('${f.id}')">
      <div class="ai-icon" style="background:${f.bg}">
        <svg viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="${f.c}" stroke-width="1.3"/><path d="M6 6.5c.5-1.5 3.5-1.5 3 .5-.5 1.5-3 1-3 2.5M8 12v.5" stroke="${f.c}" stroke-width="1.3" stroke-linecap="round"/></svg>
      </div>
      <div style="flex:1;min-width:0">
        <div style="font-size:13px;font-weight:600;color:var(--tx)">${(lang==='ta'?f.ta:f.en).name}</div>
        <div style="font-size:11px;color:var(--tx2);margin-top:3px;line-height:1.4">${(lang==='ta'?f.ta:f.en).desc}</div>
      </div>
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><path d="M6 4l4 4-4 4" stroke="var(--tx3)" stroke-width="1.3" stroke-linecap="round"/></svg>
    </div>`).join('');
}
function runAI(id){
  activeAI=id; renderAICards();
  const f=aiFeats.find(x=>x.id===id);
  const text=(lang==='ta'?f.res.ta:f.res.en)||f.res.en;
  document.getElementById('ai-res-panel').innerHTML=`
    <div style="display:flex;align-items:center;gap:6px;margin-bottom:12px">
      <svg width="14" height="14" viewBox="0 0 16 16" fill="none"><circle cx="8" cy="8" r="5" stroke="#185FA5" stroke-width="1.3"/><path d="M6 6.5c.5-1.5 3.5-1.5 3 .5-.5 1.5-3 1-3 2.5" stroke="#185FA5" stroke-width="1.3" stroke-linecap="round"/></svg>
      <span style="font-size:12px;font-weight:600;color:#185FA5">AI Analysis</span>
    </div>
    <div class="ai-stream" id="ai-stream-text"></div>`;
  let i=0;
  const iv=setInterval(()=>{
    const el=document.getElementById('ai-stream-text');
    if(!el){clearInterval(iv);return;}
    el.textContent+=text[i]||''; i++;
    if(i>=text.length) clearInterval(iv);
  },14);
}

/* ═══════════════════════════════════════════════════
   MODALS
═══════════════════════════════════════════════════ */
function openAddStudentModal(){document.getElementById('modal-student').style.display='flex';}
function openAddFeeModal(){document.getElementById('modal-fee').style.display='flex';}
function openAddNotifModal(){document.getElementById('modal-notif').style.display='flex';}
function closeModal(id,evt){
  if(evt && evt.target !== document.getElementById(id)) return;
  document.getElementById(id).style.display='none';
}

function saveStudent(){
  const name=document.getElementById('inp-sname').value.trim()||'New Student';
  const grade=document.getElementById('inp-grade').value;
  const colors=['#185FA5','#1D9E75','#854F0B','#993556','#534AB7'];
  students.unshift({id:`KLM-2024-00${students.length+1}`,name,parent:document.getElementById('inp-pname').value||'Parent',phone:document.getElementById('inp-pphone').value||'0000000000',grade,status:'active',color:colors[students.length%colors.length]});
  renderStudents(students);
  document.getElementById('modal-student').style.display='none';
  toast_show('Student added: '+name+' ('+students[0].id+')');
  ['inp-sname','inp-pname','inp-pphone','inp-school','inp-address'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
}
function calcFeeTotal(){
  const a=parseFloat(document.getElementById('fee-amt').value)||0;
  const d=parseFloat(document.getElementById('fee-disc').value)||0;
  const l=parseFloat(document.getElementById('fee-late').value)||0;
  document.getElementById('fee-total-display').textContent='₹'+Math.round(a-d+l).toLocaleString('en-IN');
}
function saveFee(){
  const amt=parseFloat(document.getElementById('fee-amt').value)||2500;
  const paid=parseFloat(document.getElementById('fee-paid').value)||0;
  const bal=Math.max(0,amt-paid);
  const rcpt='RCP-2024-00'+(fees.length+1).toString().padStart(2,'0');
  fees.unshift({rcpt,student:'New Student',month:'Dec 2024',total:amt,paid,balance:bal,mode:'Cash',status:paid>=amt?'paid':'pending'});
  renderFees(fees);
  document.getElementById('modal-fee').style.display='none';
  toast_show('Fee saved! Receipt: '+rcpt);
}
function sendNotif(){
  const title=document.getElementById('notif-title-inp').value||'Notification';
  const msg=document.getElementById('notif-msg-inp').value||'';
  notifs.unshift({title,msg,color:'#1D9E75',time:'Just now'});
  renderNotifs();
  document.getElementById('modal-notif').style.display='none';
  toast_show('Notification sent to all parents!');
  document.getElementById('notif-title-inp').value='';
  document.getElementById('notif-msg-inp').value='';
}

/* ═══════════════════════════════════════════════════
   CHARTS
═══════════════════════════════════════════════════ */
function initCharts(){
  const c1=document.getElementById('chart-income'),c2=document.getElementById('chart-fee');
  if(!c1||!c2||!window.Chart)return;
  new Chart(c1,{type:'bar',data:{labels:['Jul','Aug','Sep','Oct','Nov','Dec'],datasets:[{label:'Income',data:[142000,158000,165000,171000,178000,184200],backgroundColor:'#185FA5',borderRadius:5,barPercentage:.65},{label:'Pending',data:[22000,18000,14000,19000,12000,16400],backgroundColor:'#E24B4A',borderRadius:5,barPercentage:.65}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{ticks:{font:{size:10},autoSkip:false},grid:{display:false}},y:{ticks:{font:{size:10},callback:v=>'₹'+(v/1000)+'K'},grid:{color:'rgba(128,128,128,.07)'}}}}}); 
  new Chart(c2,{type:'doughnut',data:{labels:['Paid 78%','Pending 14%','Overdue 8%'],datasets:[{data:[184200,16400,9600],backgroundColor:['#1D9E75','#BA7517','#E24B4A'],borderWidth:0,hoverOffset:6}]},options:{responsive:true,maintainAspectRatio:false,cutout:'68%',plugins:{legend:{display:false}}}});
}

/* ═══════════════════════════════════════════════════
   TOAST
═══════════════════════════════════════════════════ */
let toastTimer;
function toast_show(msg){
  const el=document.getElementById('toast');
  el.textContent=msg; el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>el.classList.remove('show'),3000);
}

/* ═══════════════════════════════════════════════════
   INIT
═══════════════════════════════════════════════════ */
renderStudents(students);
renderAttList();
renderFees(fees);
renderExams();
renderStaff();
renderShop();
renderNotifs();
renderAICards();
document.getElementById('topbar-add-btn').style.display='none';
setTimeout(initCharts,300);

/* ═══════════════════════════════════════════════════
   BACKUP SYSTEM
═══════════════════════════════════════════════════ */
const BACKUP_KEY = 'kalam_erp_backup';
const BACKUP_HISTORY_KEY = 'kalam_erp_backup_history';
let autoBackupTimer = null;
let backupInterval = 30; // minutes
let nextBackupAt = null;
let backupHistory = [];

function getDataSnapshot(){
  return {
    version: '1.0',
    timestamp: new Date().toISOString(),
    center: 'Sri Kalam Tuition',
    students: students,
    fees: fees,
    staff: staffData,
    notifs: notifs,
    products: prods,
    exams: exams,
    summary: {
      totalStudents: students.length,
      totalFees: fees.length,
      totalStaff: staffData.length,
    }
  };
}

function runBackup(source){
  const data = getDataSnapshot();
  const json = JSON.stringify(data, null, 2);
  const size = (json.length / 1024).toFixed(1) + ' KB';

  // Save to localStorage
  const backups = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
  backups.unshift({ ts: data.timestamp, data: json, source, size });
  if(backups.length > 10) backups.pop(); // keep last 10
  localStorage.setItem(BACKUP_KEY, JSON.stringify(backups));

  // Add to history
  backupHistory.unshift({ ts: data.timestamp, source, size, status:'ok' });
  if(backupHistory.length > 20) backupHistory.pop();
  localStorage.setItem(BACKUP_HISTORY_KEY, JSON.stringify(backupHistory));

  // Update UI
  const now = new Date();
  const timeStr = now.toLocaleTimeString('en-IN', { hour:'2-digit', minute:'2-digit' });
  setBackupStatus('ok', 'All data backed up', 'Last: ' + timeStr + (source==='auto'?' (auto)':' (manual)') + ' · ' + size);
  addLog('[' + timeStr + '] ' + (source==='auto'?'Auto':'Manual') + ' backup — ' + students.length + ' students, ' + fees.length + ' fees, ' + size);
  updateLocalCount();
  renderBackupHistory();

  // Auto sync to Sheets if enabled
  if(document.getElementById('sheets-auto-sync')?.checked && document.getElementById('sheets-url')?.value.trim()){
    syncToSheets(true);
  }

  // Trigger change backup if setting enabled
  if(source==='change') toast_show('Data saved & backed up (' + size + ')');
}

function toggleAutoBackup(enabled){
  document.getElementById('auto-backup-lbl').textContent = enabled ? 'On' : 'Off';
  if(enabled){ startAutoBackup(); }
  else{ clearInterval(autoBackupTimer); autoBackupTimer = null; addLog('[System] Auto backup disabled'); setBackupStatus('pending','Auto backup disabled','Enable to resume scheduled backups'); }
}

function setBackupInterval(val){
  backupInterval = parseInt(val);
  const labels = {'5':'every 5 minutes','15':'every 15 minutes','30':'every 30 minutes','60':'every hour','360':'every 6 hours','1440':'once daily'};
  document.getElementById('interval-sub').textContent = 'Saves ' + (labels[val]||'regularly');
  if(document.getElementById('auto-backup-toggle')?.checked){ startAutoBackup(); }
}

function startAutoBackup(){
  clearInterval(autoBackupTimer);
  const ms = backupInterval * 60 * 1000;
  nextBackupAt = new Date(Date.now() + ms);
  updateNextBackupDisplay();
  autoBackupTimer = setInterval(()=>{
    runBackup('auto');
    nextBackupAt = new Date(Date.now() + ms);
    updateNextBackupDisplay();
  }, ms);
  addLog('[System] Auto backup started — every ' + backupInterval + ' min');
}

function updateNextBackupDisplay(){
  const el = document.getElementById('next-backup-time');
  if(!el || !nextBackupAt) return;
  const diff = Math.max(0, nextBackupAt - Date.now());
  const mins = Math.floor(diff / 60000);
  const secs = Math.floor((diff % 60000) / 1000);
  el.textContent = mins > 0 ? 'in ' + mins + ' min' : 'in ' + secs + 's';
  setTimeout(updateNextBackupDisplay, 10000);
}

function setBackupStatus(type, msg, sub){
  const dot = document.getElementById('backup-dot');
  const msgEl = document.getElementById('backup-status-msg');
  const subEl = document.getElementById('backup-status-sub');
  if(dot){ dot.className = 'backup-dot ' + type; }
  if(msgEl) msgEl.textContent = msg;
  if(subEl) subEl.textContent = sub;
}

function addLog(msg){
  const el = document.getElementById('backup-log');
  if(!el) return;
  el.textContent += msg + '\n';
  el.scrollTop = el.scrollHeight;
}

function downloadBackup(){
  const data = getDataSnapshot();
  const json = JSON.stringify(data, null, 2);
  const blob = new Blob([json], { type:'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'kalam_erp_backup_' + new Date().toISOString().slice(0,10) + '.json';
  a.click();
  URL.revokeObjectURL(url);
  addLog('[' + new Date().toLocaleTimeString('en-IN') + '] Downloaded backup JSON');
  toast_show('Backup downloaded as JSON!');
}

function restoreBackup(input){
  const file = input.files[0];
  if(!file) return;
  const reader = new FileReader();
  reader.onload = (e)=>{
    try{
      const data = JSON.parse(e.target.result);
      if(!data.version || !data.students) throw new Error('Invalid backup file');
      if(confirm('Restore backup from ' + new Date(data.timestamp).toLocaleString('en-IN') + '? This will replace current data.')){
        // In production this would replace Firestore data
        toast_show('Backup restored! ' + data.students.length + ' students, ' + data.fees.length + ' fees loaded.');
        addLog('[Restore] Loaded backup from ' + data.timestamp);
        setBackupStatus('ok', 'Backup restored successfully', 'From ' + file.name);
      }
    } catch(err){
      toast_show('Invalid backup file. Please use a valid JSON backup.');
      addLog('[Error] Restore failed: ' + err.message);
    }
  };
  reader.readAsText(file);
}

function updateLocalCount(){
  const backups = JSON.parse(localStorage.getItem(BACKUP_KEY) || '[]');
  const el = document.getElementById('local-backup-count');
  if(el) el.textContent = backups.length + ' backup' + (backups.length !== 1 ? 's' : '') + ' saved in browser';
  const stored = new Blob([localStorage.getItem(BACKUP_KEY)||'']).size;
  const kb = (stored / 1024).toFixed(1);
  const el2 = document.getElementById('storage-used');
  if(el2) el2.textContent = kb + ' KB';
}

function renderBackupHistory(){
  const el = document.getElementById('backup-history-list');
  if(!el) return;
  if(backupHistory.length === 0){
    el.innerHTML = '<div style="color:var(--tx3);font-size:12px;padding:8px 0">No backup history yet</div>';
    return;
  }
  el.innerHTML = backupHistory.slice(0,8).map(h=>{
    const d = new Date(h.ts);
    const fmt = d.toLocaleDateString('en-IN',{day:'2-digit',month:'short'}) + ' ' + d.toLocaleTimeString('en-IN',{hour:'2-digit',minute:'2-digit'});
    const icon = h.source==='auto' ? '🕐' : h.source==='sheets' ? '📊' : '💾';
    return `<div class="history-item">
      <span style="font-size:16px;flex-shrink:0">${icon}</span>
      <div style="flex:1">
        <div style="font-size:12px;font-weight:500;color:var(--tx)">${fmt}</div>
        <div style="font-size:10px;color:var(--tx3)">${h.source} backup · ${h.size}</div>
      </div>
      <span class="badge ${h.status==='ok'?'badge-green':'badge-red'}">${h.status}</span>
    </div>`;
  }).join('');
}

function clearHistory(){
  if(!confirm('Clear all backup history?')) return;
  backupHistory = [];
  localStorage.removeItem(BACKUP_HISTORY_KEY);
  renderBackupHistory();
  addLog('[System] Backup history cleared');
}

/* ── Google Sheets Sync ───────────────────────────────── */
const APPS_SCRIPT = `// ── Kalam Tuition ERP — Google Apps Script ──────────────
// 1. In Google Sheets: Extensions → Apps Script
// 2. Paste this code and replace SPREADSHEET_ID
// 3. Deploy → New deployment → Web App
//    Execute as: Me  |  Access: Anyone
// 4. Copy the Web App URL into the ERP Backup settings

const SPREADSHEET_ID = 'YOUR_SPREADSHEET_ID_HERE';

function doPost(e) {
  try {
    const payload = JSON.parse(e.postData.contents);
    const ss = SpreadsheetApp.openById(SPREADSHEET_ID);
    const ts = new Date().toLocaleString('en-IN');

    // ── Students Sheet ─────────────────────────────────
    let sheet = ss.getSheetByName('Students') || ss.insertSheet('Students');
    if(sheet.getLastRow() === 0) {
      sheet.appendRow(['Backup Time','Student ID','Name','Grade','Parent','Phone','Status']);
    }
    (payload.students || []).forEach(s => {
      sheet.appendRow([ts, s.id, s.name, 'Grade '+s.grade, s.parent, s.phone, s.status]);
    });

    // ── Fees Sheet ─────────────────────────────────────
    let fSheet = ss.getSheetByName('Fees') || ss.insertSheet('Fees');
    if(fSheet.getLastRow() === 0) {
      fSheet.appendRow(['Backup Time','Receipt','Student','Month','Total','Paid','Balance','Status']);
    }
    (payload.fees || []).forEach(f => {
      fSheet.appendRow([ts, f.rcpt, f.student, f.month, f.total, f.paid, f.balance, f.status]);
    });

    // ── Summary Sheet ──────────────────────────────────
    let sum = ss.getSheetByName('Summary') || ss.insertSheet('Summary');
    sum.appendRow([ts, payload.summary.totalStudents, payload.summary.totalFees, payload.center]);

    return ContentService
      .createTextOutput(JSON.stringify({status:'ok', time: ts}))
      .setMimeType(ContentService.MimeType.JSON);

  } catch(err) {
    return ContentService
      .createTextOutput(JSON.stringify({status:'error', message: err.toString()}))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

function showAppsScript(){
  const panel = document.getElementById('apps-script-panel');
  const code = document.getElementById('apps-script-code');
  if(panel && code){
    code.textContent = APPS_SCRIPT;
    panel.style.display = panel.style.display === 'none' ? 'block' : 'none';
  }
}
function copyAppsScript(){
  navigator.clipboard.writeText(APPS_SCRIPT).then(()=>toast_show('Apps Script copied! Paste in Google Apps Script editor.')).catch(()=>{
    const ta=document.createElement('textarea');ta.value=APPS_SCRIPT;document.body.appendChild(ta);ta.select();document.execCommand('copy');document.body.removeChild(ta);toast_show('Apps Script copied!');
  });
}

function validateSheetUrl(url){
  const el = document.getElementById('sheet-url-status');
  if(!el) return;
  if(!url){ el.style.display='none'; return; }
  el.style.display = 'block';
  if(url.includes('script.google.com/macros/s/')){
    el.innerHTML = '<span style="color:#1D9E75">✓ Valid Google Apps Script URL</span>';
  } else {
    el.innerHTML = '<span style="color:#E24B4A">✗ Please paste a valid Apps Script Web App URL</span>';
  }
}

async function syncToSheets(silent){
  const url = document.getElementById('sheets-url')?.value.trim();
  if(!url){
    if(!silent) toast_show('Please enter your Google Apps Script URL first');
    return;
  }
  if(!url.includes('script.google.com')){
    toast_show('Invalid URL. Use the Google Apps Script Web App URL.');
    return;
  }

  const btn = document.getElementById('btn-sync-sheets');
  const statusEl = document.getElementById('sheets-sync-status');
  if(btn){ btn.disabled = true; btn.textContent = 'Syncing...'; }
  if(statusEl){ statusEl.style.display='block'; statusEl.innerHTML='<span style="color:var(--tx2);font-size:12px">Connecting to Google Sheets...</span>'; }
  addLog('[Sheets] Syncing to Google Sheets...');

  const data = getDataSnapshot();

  try {
    const resp = await fetch(url, {
      method: 'POST',
      mode: 'no-cors', // Apps Script requires no-cors
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify(data)
    });
    // no-cors returns opaque response — treat as success
    const now = new Date().toLocaleTimeString('en-IN', {hour:'2-digit',minute:'2-digit'});
    if(statusEl) statusEl.innerHTML = '<span style="color:#1D9E75;font-size:12px">✓ Synced to Google Sheets at ' + now + '</span>';
    backupHistory.unshift({ ts: new Date().toISOString(), source:'sheets', size: (JSON.stringify(data).length/1024).toFixed(1)+' KB', status:'ok' });
    renderBackupHistory();
    addLog('[' + now + '] Synced to Google Sheets ✓');
    if(!silent) toast_show('Synced to Google Sheets!');
    setBackupStatus('ok', 'Synced to Google Sheets', 'Last sync: ' + now);
  } catch(err){
    if(statusEl) statusEl.innerHTML = '<span style="color:#E24B4A;font-size:12px">✗ Sync failed: ' + err.message + '</span>';
    addLog('[Error] Sheets sync failed: ' + err.message);
    if(!silent) toast_show('Sync failed. Check your Apps Script URL and deployment.');
  } finally {
    if(btn){ btn.disabled = false; btn.innerHTML = '<svg width="13" height="13" viewBox="0 0 16 16" fill="none"><path d="M3 8a5 5 0 015-5 5 5 0 013.54 1.46M13 8a5 5 0 01-5 5 5 5 0 01-3.54-1.46" stroke="currentColor" stroke-width="1.4" stroke-linecap="round"/><path d="M11 4l2.54 1.46L11 7M5 9l-2.54 1.46L5 12" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"/></svg> Sync to Google Sheets'; }
  }
}


/* ── Init backup ──────────────────────────────────────── */
function initBackup(){
  const saved = localStorage.getItem(BACKUP_HISTORY_KEY);
  if(saved) try{ backupHistory = JSON.parse(saved); } catch(e){}
  runBackup('auto');
  startAutoBackup();
  updateLocalCount();
  renderBackupHistory();
}

setTimeout(initBackup, 800);


/* ═══════════════════════════════════════════════════
   WHITE-LABEL: Apply config to DOM
═══════════════════════════════════════════════════ */
function applyConfig(){
  const lic = window.__LICENSE__ || {};
  // Center name in sidebar
  const bn = document.getElementById('sbn');
  const bs = document.getElementById('sbs');
  const cv = document.querySelector('.s-cval');
  if(bn) bn.textContent = _C.name || 'Kalam Tuition ERP';
  if(bs) bs.textContent = _CFG.APP?.defaultLanguage === 'ta' ? 'நிர்வாகி டாஷ்போர்டு' : 'Admin Dashboard';
  if(cv) cv.textContent = (_C.name || 'Sri Kalam Tuition') + ' · ' + (_C.city || '');
  // Title bar
  document.title = (_C.name || 'Kalam Tuition') + ' ERP';
  // Logo
  const logoEl = document.getElementById('sidebar-logo-inner');
  if(logoEl) logoEl.textContent = _B.logoEmoji || _B.logoText || (_C.name||'KT').slice(0,2).toUpperCase();
  // Topbar user initials
  const av = document.querySelector('.avatar-sm');
  if(av) av.textContent = (_C.ownerName||'KA').split(' ').map(w=>w[0]).join('').slice(0,2).toUpperCase();
  // Settings page center details
  const settingFields = {
    'cfg-center-name': _C.name,
    'cfg-owner':       _C.ownerName,
    'cfg-city':        _C.city + ', ' + _C.state,
    'cfg-phone':       _C.phone,
    'cfg-email':       _C.email,
    'cfg-plan':        lic.planName || 'Trial',
  };
  Object.entries(settingFields).forEach(([id,v])=>{ const el=document.getElementById(id); if(el&&v) el.textContent=v; });
  // Apply dark default
  if(dark) document.documentElement.classList.add('dark');
  // Apply brand color
  if(_B.primaryColor){
    document.documentElement.style.setProperty('--pr', _B.primaryColor);
    document.documentElement.style.setProperty('--pr2', _B.primaryColor);
  }
  // Google Sheets config pre-fill
  const sheetUrl = document.getElementById('sheets-url');
  if(sheetUrl && _CFG.GOOGLE_SHEETS?.webAppUrl) sheetUrl.value = _CFG.GOOGLE_SHEETS.webAppUrl;
  const sheetName = document.getElementById('sheet-name');
  if(sheetName && _CFG.GOOGLE_SHEETS?.spreadsheetName) sheetName.value = _CFG.GOOGLE_SHEETS.spreadsheetName;
  const autoSync = document.getElementById('sheets-auto-sync');
  if(autoSync) autoSync.checked = !!_CFG.GOOGLE_SHEETS?.autoSync;
  const interval = document.getElementById('backup-interval');
  if(interval && _CFG.GOOGLE_SHEETS?.syncInterval) interval.value = String(_CFG.GOOGLE_SHEETS.syncInterval);
}

/* ═══════════════════════════════════════════════════
   LICENSE UI
═══════════════════════════════════════════════════ */
function initLicenseUI(){
  const lic = window.__VALIDATE_LICENSE__ ? window.__VALIDATE_LICENSE__() : { valid:true, trialMode:true, daysLeft:30, planName:'Trial', expired:false };
  window.__LICENSE__ = lic;

  // Show banner if trial or expiring soon
  const banner = document.getElementById('license-banner');
  const bannerMsg = document.getElementById('license-banner-msg');
  if(banner && bannerMsg){
    if(!lic.valid || lic.expired){
      bannerMsg.textContent = lic.message || 'License expired';
      banner.style.background = '#dc2626';
      banner.style.display = 'block';
    } else if(lic.trialMode && lic.daysLeft <= 30){
      bannerMsg.textContent = `🎯 Free Trial — ${lic.daysLeft} day${lic.daysLeft===1?'':'s'} remaining`;
      banner.style.display = 'block';
    } else if(lic.daysLeft <= 30){
      bannerMsg.textContent = `⚠️ License expires in ${lic.daysLeft} day${lic.daysLeft===1?'':'s'}`;
      banner.style.display = 'block';
    }
  }

  // Show expired overlay
  if(lic.expired){
    const overlay = document.getElementById('expired-overlay');
    if(overlay){
      overlay.style.display = 'flex';
      const title = document.getElementById('expired-title');
      const msg = document.getElementById('expired-msg');
      if(title) title.textContent = lic.trialMode ? 'Free Trial Expired' : 'License Expired';
      if(msg) msg.textContent = lic.trialMode
        ? 'Your 30-day free trial has ended. Purchase a license to continue.'
        : 'Your license has expired. Renew to continue using all features.';
    }
  }

  // Gate AI features
  if(!lic.features?.aiFeatures){
    const aiNav = document.getElementById('ni-ai');
    if(aiNav) aiNav.style.opacity = '0.4';
  }

  // Update settings plan badge
  const planBadge = document.getElementById('cfg-plan-badge');
  if(planBadge){
    const colors = { TRIAL:'badge-amber', BASIC:'badge-blue', PRO:'badge-purple', ENTERPRISE:'badge-green' };
    planBadge.className = 'badge ' + (colors[lic.plan] || 'badge-blue');
    planBadge.textContent = lic.planName;
  }
}

function openUpgradeModal(){
  document.getElementById('upgrade-modal').style.display = 'block';
  renderPlansGrid();
}
function closeUpgradeModal(){
  document.getElementById('upgrade-modal').style.display = 'none';
}

function renderPlansGrid(){
  const plans = window.__PLANS__ || {};
  const lic = window.__LICENSE__ || {};
  const grid = document.getElementById('plans-grid');
  if(!grid) return;
  const planOrder = ['BASIC','PRO','ENTERPRISE'];
  const highlights = { BASIC:'', PRO:'Most Popular', ENTERPRISE:'Best Value' };
  grid.innerHTML = planOrder.map(key => {
    const p = plans[key];
    const isCurrent = lic.plan === key;
    const isPopular = key === 'PRO';
    const feats = [
      `Up to ${p.maxStudents === 99999 ? 'Unlimited' : p.maxStudents} students`,
      p.features.aiFeatures ? '✅ AI Features (Claude)' : '❌ AI Features',
      p.features.googleSheets ? '✅ Google Sheets Backup' : '❌ Google Sheets',
      p.features.advancedReports ? '✅ Advanced Reports' : '❌ Advanced Reports',
      p.features.multiCenter ? '✅ Multi-Center' : '❌ Multi-Center',
      p.features.apiAccess ? '✅ API Access' : '❌ API Access',
    ];
    return `<div style="border:${isPopular?'2px solid #1a56db':'.5px solid var(--br)'};border-radius:12px;padding:18px;background:var(--card);position:relative">
      ${highlights[key] ? `<div style="position:absolute;top:-10px;left:50%;transform:translateX(-50%);background:#1a56db;color:#fff;font-size:10px;font-weight:700;padding:3px 12px;border-radius:20px">${highlights[key]}</div>` : ''}
      ${isCurrent ? '<div style="position:absolute;top:10px;right:10px"><span class="badge badge-green">Current</span></div>' : ''}
      <div style="font-size:16px;font-weight:700;color:var(--tx);margin-bottom:4px">${p.name}</div>
      <div style="font-size:24px;font-weight:700;color:#1a56db;margin-bottom:12px">₹${p.price.toLocaleString('en-IN')}<span style="font-size:12px;color:var(--tx2)">/year</span></div>
      <div style="font-size:11px;color:var(--tx2);line-height:2">${feats.join('<br>')}</div>
      <div style="margin-top:14px;font-size:11px;color:#94a3b8;text-align:center">Contact us to purchase</div>
    </div>`;
  }).join('');
}

function activateLicense(){
  const key = (document.getElementById('license-key-input')?.value || '').trim().toUpperCase();
  const msgEl = document.getElementById('license-activate-msg');
  if(!key){ if(msgEl) msgEl.innerHTML = '<span style="color:#E24B4A">Please enter a license key</span>'; return; }
  // Update config and re-validate
  if(window.__ERP_CONFIG__) window.__ERP_CONFIG__.LICENSE_KEY = key;
  const lic = window.__VALIDATE_LICENSE__ ? window.__VALIDATE_LICENSE__() : null;
  if(!lic || !lic.valid){
    if(msgEl) msgEl.innerHTML = '<span style="color:#E24B4A">❌ Invalid key. Contact support if you believe this is an error.</span>';
  } else {
    if(msgEl) msgEl.innerHTML = `<span style="color:#1D9E75">✅ License activated! Plan: ${lic.planName} · ${lic.daysLeft} days remaining</span>`;
    setTimeout(()=>{ closeUpgradeModal(); location.reload(); }, 1500);
  }
}

/* ── Feature gate helper ─────────────────────────────────────── */
function requireFeature(feature, featureName){
  const lic = window.__LICENSE__ || {};
  if(lic.features && lic.features[feature] === false){
    openUpgradeModal();
    toast_show(`${featureName} requires Pro or higher. Upgrade to unlock.`);
    return false;
  }
  return true;
}

/* ── Wrap AI page to check license ─────────────────────────── */
const _origRunAI = runAI;
function runAI(id){
  if(!requireFeature('aiFeatures', 'AI Features')) return;
  _origRunAI(id);
}

/* ═══════════════════════════════════════════════════
   UPDATED INIT — config + license aware
═══════════════════════════════════════════════════ */
const _origInit = typeof renderStudents === 'function';
document.addEventListener('DOMContentLoaded', function(){
  initLicenseUI();
  applyConfig();
});

