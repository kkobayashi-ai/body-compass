const KEY='bodyCompassV3';
const today=()=>new Date().toISOString().slice(0,10);
const $=id=>document.getElementById(id);
let db=load();
let currentMealPhoto='';let currentWeightPhoto='';let currentPosturePhoto='';
function load(){try{return JSON.parse(localStorage.getItem(KEY))||{days:{},profile:{}}}catch{return{days:{},profile:{}}}}
function save(){localStorage.setItem(KEY,JSON.stringify(db));render();}
function day(){const d=today();db.days[d] ||= {meals:[],steps:0,stepsBurn:0,weight:null,bodyFat:null,sleep:null,posture:null,photos:{}};return db.days[d];}
function num(v){return Number(v||0)}
function download(name,content,type){const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([content],{type}));a.download=name;a.click();URL.revokeObjectURL(a.href)}
function readImage(input,cb){const f=input.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>cb(r.result);r.readAsDataURL(f)}
function estimateFood(memo,kind){
  const t=(memo||'').toLowerCase();
  const food=[
    ['ラーメン',650,25,20,85],['カレー',750,20,25,105],['唐揚げ',700,35,35,55],['定食',800,35,28,95],['寿司',600,30,8,100],['牛丼',700,25,25,90],['パスタ',720,25,22,100],['サラダ',220,10,12,18],['焼肉',850,45,55,30],['おにぎり',180,4,1,38],['弁当',750,30,25,95],['パン',320,9,12,45],['卵',90,7,6,1],['プロテイン',130,24,2,4]
  ];
  const drinks=[
    ['水',0,0,0,0],['お茶',0,0,0,0],['ブラックコーヒー',5,0,0,1],['コーヒー',60,2,2,9],['カフェラテ',160,8,7,16],['ラテ',180,8,7,20],['ジュース',180,0,0,45],['コーラ',180,0,0,45],['ビール',160,1,0,12],['ワイン',120,0,0,4],['日本酒',180,0,0,7],['ハイボール',80,0,0,0],['牛乳',140,7,8,10],['スムージー',220,5,2,45]
  ];
  const arr=kind==='drink'?drinks:food.concat(drinks);
  for(const x of arr){if(t.includes(x[0].toLowerCase()))return {kcal:x[1],p:x[2],f:x[3],c:x[4],matched:x[0]}}
  if(kind==='drink')return {kcal:120,p:2,f:2,c:22,matched:'飲み物の概算'};
  if(kind==='snack')return {kcal:250,p:5,f:12,c:32,matched:'間食の概算'};
  return {kcal:650,p:25,f:22,c:85,matched:'食事の概算'};
}
function burnFromSteps(steps){const w=day().weight || latestWeight() || 70;return Math.round(num(steps)*num(w)*0.00057)}
function latestWeight(){return Object.values(db.days).reverse().find(d=>d.weight)?.weight||null}
function score(d){let s=0;if(d.meals?.length)s+=25;if(d.steps>=8000)s+=25;else s+=Math.round(d.steps/8000*25);if(d.weight)s+=15;if(d.sleep){s+=d.sleep.hours>=7?20:Math.round(d.sleep.hours/7*20)}if(d.posture)s+=15;return Math.min(100,s)}
function comment(d){const cal=d.meals.reduce((a,m)=>a+num(m.kcal),0);if(!d.meals.length)return 'まずは食事か飲み物を1つ記録しましょう。';if(d.steps<5000)return '食事記録はできています。今日は歩数を少し増やすと改善します。';if(d.sleep&&d.sleep.hours<6)return '歩数は良いです。睡眠が短いため、今日は早めに休むのがおすすめです。';if(cal>2500)return '摂取カロリーが多めです。夜は高たんぱく・低脂質を意識しましょう。';return '良いペースです。記録を継続できれば改善傾向が見えます。'}
function sleepHours(bed,wake){if(!bed||!wake)return 0;let [bh,bm]=bed.split(':').map(Number),[wh,wm]=wake.split(':').map(Number);let b=bh*60+bm,w=wh*60+wm;if(w<=b)w+=1440;return Math.round((w-b)/60*10)/10}
function render(){const d=day();$('todayLabel').textContent=new Date().toLocaleDateString('ja-JP',{month:'long',day:'numeric',weekday:'short'});const cal=d.meals.reduce((a,m)=>a+num(m.kcal),0);$('todayCalories').textContent=Math.round(cal);$('todayBurn').textContent=d.stepsBurn||0;$('todaySteps').textContent=d.steps||0;$('scoreValue').textContent=score(d);$('coachComment').textContent=comment(d);$('stepsBurnPreview').textContent=`${burnFromSteps($('stepsInput')?.value || d.steps || 0)} kcal`;renderHistory();}
function renderHistory(){const el=$('historyList');if(!el)return;const dates=Object.keys(db.days).sort().reverse().slice(0,7);el.innerHTML=dates.map(date=>{const d=db.days[date],cal=d.meals.reduce((a,m)=>a+num(m.kcal),0);return `<div class="history-item"><strong>${date}</strong>摂取 ${Math.round(cal)}kcal / 歩数 ${d.steps||0} / 消費 ${d.stepsBurn||0}kcal / 体重 ${d.weight||'-'}kg / 睡眠 ${d.sleep?.hours||'-'}h</div>`}).join('')||'<p class="muted">まだ履歴がありません。</p>'}

document.querySelectorAll('.tabs button').forEach(b=>b.onclick=()=>{document.querySelectorAll('.tabs button,.tab-panel').forEach(x=>x.classList.remove('active'));b.classList.add('active');$(b.dataset.tab).classList.add('active')});
$('mealPhoto').onchange=e=>readImage(e.target,data=>{currentMealPhoto=data;$('mealPreview').src=data;$('mealPreview').classList.remove('hidden')});
$('weightPhoto').onchange=e=>readImage(e.target,data=>{currentWeightPhoto=data;$('weightPreview').src=data;$('weightPreview').classList.remove('hidden')});
$('posturePhoto').onchange=e=>readImage(e.target,data=>{currentPosturePhoto=data;$('posturePreview').src=data;$('posturePreview').classList.remove('hidden')});
$('estimateMeal').onclick=()=>{const est=estimateFood($('mealMemo').value,$('mealKind').value);$('mealKcal').value=est.kcal;$('mealProtein').value=est.p;$('mealFat').value=est.f;$('mealCarb').value=est.c;alert(`簡易推定：${est.matched}\n必要に応じて数値を修正してください。`)};
$('saveMeal').onclick=()=>{const d=day();d.meals.push({time:new Date().toLocaleTimeString('ja-JP',{hour:'2-digit',minute:'2-digit'}),kind:$('mealKind').value,memo:$('mealMemo').value,kcal:num($('mealKcal').value),p:num($('mealProtein').value),f:num($('mealFat').value),c:num($('mealCarb').value),photo:currentMealPhoto});['mealMemo','mealKcal','mealProtein','mealFat','mealCarb'].forEach(id=>$(id).value='');currentMealPhoto='';$('mealPreview').classList.add('hidden');save();alert('食事・飲み物を記録しました。')};
$('stepsInput').oninput=()=>{$('stepsBurnPreview').textContent=`${burnFromSteps($('stepsInput').value)} kcal`};
$('saveSteps').onclick=()=>{const d=day();d.steps=num($('stepsInput').value);d.stepsBurn=burnFromSteps(d.steps);save();alert('歩数を保存しました。')};
$('saveWeight').onclick=()=>{const d=day();d.weight=num($('weightInput').value);d.bodyFat=num($('bodyFatInput').value)||null;d.photos.weight=currentWeightPhoto;currentWeightPhoto='';save();alert('体重を保存しました。')};
$('saveSleep').onclick=()=>{const h=sleepHours($('bedTime').value,$('wakeTime').value);day().sleep={bed:$('bedTime').value,wake:$('wakeTime').value,quality:num($('sleepQuality').value),hours:h};save();alert('睡眠を保存しました。')};
$('savePosture').onclick=()=>{day().posture={score:num($('postureScore').value),photo:currentPosturePhoto,date:new Date().toISOString()};currentPosturePhoto='';save();alert('姿勢を保存しました。')};
$('exportJson').onclick=()=>download(`body-compass-backup-${today()}.json`,JSON.stringify(db,null,2),'application/json');
$('importJson').onchange=e=>{const f=e.target.files?.[0];if(!f)return;const r=new FileReader();r.onload=()=>{try{db=JSON.parse(r.result);save();alert('バックアップを読み込みました。')}catch{alert('読み込みに失敗しました。')}};r.readAsText(f)};
$('exportCsv').onclick=()=>{let rows=['date,calories,protein,fat,carb,steps,stepsBurn,weight,bodyFat,sleepHours,postureScore'];Object.keys(db.days).sort().forEach(date=>{const d=db.days[date],cal=d.meals.reduce((a,m)=>a+num(m.kcal),0),p=d.meals.reduce((a,m)=>a+num(m.p),0),f=d.meals.reduce((a,m)=>a+num(m.f),0),c=d.meals.reduce((a,m)=>a+num(m.c),0);rows.push([date,cal,p,f,c,d.steps||0,d.stepsBurn||0,d.weight||'',d.bodyFat||'',d.sleep?.hours||'',d.posture?.score||''].join(','))});download(`body-compass-${today()}.csv`,rows.join('\n'),'text/csv')};
if('serviceWorker' in navigator){navigator.serviceWorker.register('./sw.js').catch(()=>{})}
render();
