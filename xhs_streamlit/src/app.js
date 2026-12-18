import {startResponse,submitResponse,isDemo} from './data.js';
import {feedMarkup,postMarkup,overlayMarkup,panelMarkup,suggestionsMarkup,updatePostPhoto,cards} from './stimulus.js';
const pathMatch = location.pathname.match(/^\/e\/(search-basic|search-reviewed|browse-basic|browse-reviewed)\/?$/);
const slug = pathMatch ? pathMatch[1] : location.hash.split('/').pop();
const config = {
  'search-basic': {mode:'搜索'},
  'search-reviewed': {mode:'搜索'},
  'browse-basic': {mode:'浏览'},
  'browse-reviewed': {mode:'浏览'}
}[slug];
const root = document.querySelector('#app');
let recordId = null;
let answers = {};
let page = 0;
let screenAnswers={screen1:null,screen2:null};
let recordedScreen=null;
let feedScrollTop=0;
let postScrollTop=0;
let suppressImageClickUntil=0;
const ui={displayMode:config?.mode||'浏览',searched:false,query:'',draft:'',searchTab:'全部',discoverTab:'推荐',discoverTop:'发现',nav:'首页',view:'feed',returnView:'feed',panelReturn:'feed',panelReturnNav:'首页',currentPost:'target',photoIndex:0,liked:new Set(),saved:new Set(),followed:new Set(),comments:{},overlay:null,profileAuthor:'',productId:'temple',productName:'',productSaved:false,draftNote:''};
const occupation = ['学生','企业、公司职员','公务员、事业单位人员','教师、科研人员','医护人员','自由职业者、个体经营者','退休人员','暂无职业、待业','其他'];
const scaleQuestions = [
  ['q3','Q3. 阅读了这篇帖子后，我会关注这位创作者的账号。'],
  ['q4','Q4. 我会给这篇帖子点赞。'],
  ['q5','Q5. 我会在这篇帖子下评论。'],
  ['q6','Q6. 我会转发这篇帖子。'],
  ['q7','Q7. 我会收藏这篇帖子。'],
  ['q8','Q8. 这篇帖子的撰写与创作投入了大量精力。'],
  ['q9','Q9. 创作者为这篇帖子的撰写与创作付出了很多心血。'],
  ['q10','Q10. 创作这篇帖子花费了很长时间。'],
  ['q11','Q11. 创作这篇帖子投入了不少资源。'],
  ['q12','Q12. 创作者创作这篇帖子的动机很强。'],
  ['q13','Q13. 这篇帖子给人真诚的印象。'],
  ['q14','Q14. 这篇帖子看起来很真实。'],
  ['q15','Q15. 这篇帖子显得真实可信。'],
  ['q16','Q16. 这篇帖子给人自然的感觉。']
];
function escapeHTML(s) { return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function button(label, id='next') { return `<button class="primary" id="${id}" type="button">${label}</button>`; }
function shell(kicker,title,content,action,progress='') {
  document.body.classList.remove('stimulus-active');
  root.innerHTML = `<section class="surface">
    ${isDemo ? '<div class="demo-note">演示模式 · 答卷只保存在当前浏览器</div>' : ''}<div class="brand"><span class="brandmark">●</span> 旅行内容阅读体验调查</div>${progress ? `<div class="progress"><span style="width:${progress}"></span></div>`:''}<div class="content"><div class="eyebrow">${kicker}</div><h1>${title}</h1>${content}</div>${action ? `<div class="action">${action}</div>`:''}</section>`;
  scrollTo({top:0,behavior:'instant'});
}
function error(message) {
  const el = document.querySelector('#error');
  if (el) { el.textContent=message; el.hidden=false; el.scrollIntoView({block:'nearest'}); }
}
function errBox() { return '<p id="error" class="error" role="alert" hidden></p>'; }
function choice(name,options) { return `<div class="choices">${options.map((s,i)=>`<label class="choice"><input type="radio" name="${name}" value="${escapeHTML(s)}"><span>${escapeHTML(s)}</span></label>`).join('')}</div>`; }
function readRadio(name) { return document.querySelector(`input[name="${name}"]:checked`)?.value; }
function card(content) { return `<div class="question">${content}</div>`; }
function welcome() {
  shell('欢迎参与','旅行内容阅读体验调查',`<p class="lead">尊敬的参与者您好！感谢您参与此次的问卷调查，本项调查将以匿名的形式进行，调研数据只用于科学研究，不会泄露您任何隐私。您回答的真实性对于我们的研究十分重要，请您根据实际感受填写，欢迎您的作答。</p><p class="hint">请在安静环境中完成作答。页面中的内容仅用于本次研究。</p>`,button('开始作答'));
  document.querySelector('#next').onclick=screen;
}
function screen() {
  shell('第一步 · 筛选问题','请根据实际情况作答',`${card(`<h2>Q1. 过去1个月内，您是否使用过小红书？</h2>${choice('screen1',['是','否'])}`)}${card(`<h2>Q2. 您在小红书浏览内容时，是否留意到一些帖子带有AI生成/AI协助创作标签的标识？</h2>${choice('screen2',['是','否'])}`)}${errBox()}`,`<button class="secondary" id="back" type="button">上一步</button>${button('下一步')}`,'12%');
  for(const name of ['screen1','screen2']){
    const value=screenAnswers[name];
    const selected=[...document.querySelectorAll(`input[name="${name}"]`)].find(x=>x.value===value);
    if(selected)selected.checked=true;
  }
  document.querySelector('#back').onclick=welcome;
  document.querySelector('#next').onclick=function() {
    const screen1=readRadio('screen1'), screen2=readRadio('screen2');
    if (!screen1 || !screen2) return error('请完成两道问题后继续。');
    screenAnswers={screen1,screen2};sceneIntro();
  };
}
function sceneText() { return config.mode==='搜索' ? '您计划近期前往厦门鼓浪屿游玩。您打开小红书，在搜索框中输入“厦门鼓浪屿旅游攻略”。搜索结果中，下面这篇帖子引起了您的注意。' : '您计划近期前往厦门鼓浪屿游玩。您打开小红书，在发现页面浏览推荐内容。浏览过程中，下面这篇帖子引起了您的注意。'; }
function sceneIntro(){
  shell('第二步 · 阅读情境','即将进入浏览页面',`<p class="lead">${sceneText()}</p><p class="hint">请像平时浏览手机内容一样阅读。找到“鼓浪屿｜不做攻略真的走到腿软!”这篇帖子并打开。</p>${errBox()}`,`<button class="secondary" id="back" type="button">上一步</button>${button('进入页面')}`,'22%');
  document.querySelector('#back').onclick=screen;
  document.querySelector('#next').onclick=async function(){
    this.disabled=true;
    try{
      const current=JSON.stringify(screenAnswers);
      if(!recordId||recordedScreen!==current){recordId=await startResponse(slug,screenAnswers.screen1,screenAnswers.screen2);recordedScreen=current;feedScrollTop=0;}
      feed();
    }catch(e){this.disabled=false;error(e.message);}
  };
}
function feed() {
  document.body.classList.add('stimulus-active');
  ui.view='feed';ui.nav='首页';ui.overlay=null;
  root.innerHTML=feedMarkup(ui);
  document.querySelector('#feed-scroll').scrollTop=feedScrollTop;
}
function post() {
  document.body.classList.add('stimulus-active');
  ui.view='post';ui.overlay=null;
  root.innerHTML=postMarkup(ui,slug.endsWith('reviewed'));
  if(ui.currentPost==='target')document.querySelector('#review-text').textContent=slug.endsWith('reviewed')?'｜创作者已审核':'';
  document.querySelector('#post-scroll').scrollTop=postScrollTop;
}
function panel(name){
  document.body.classList.add('stimulus-active');
  ui.view='panel';ui.nav=name;ui.overlay=null;
  root.innerHTML=panelMarkup(ui);
  document.querySelector('#feed-scroll').scrollTop=feedScrollTop;
}
function rememberScroll(){
  if(ui.view==='post')postScrollTop=document.querySelector('#post-scroll')?.scrollTop||0;
  else feedScrollTop=document.querySelector('#feed-scroll')?.scrollTop||0;
}
function redraw(){rememberScroll();if(ui.view==='post')post();else if(ui.view==='panel')panel(ui.nav);else feed();}
function showOverlay(name){
  ui.overlay=name;document.querySelectorAll('.xhs-overlay,.xhs-overlay-backdrop,.xhs-sheet').forEach(x=>x.remove());
  document.querySelector('.mobile-app')?.insertAdjacentHTML('beforeend',overlayMarkup(ui));
  document.querySelector('.xhs-sheet input,.xhs-sheet textarea')?.focus();
}
function toast(message){const el=document.querySelector('#xhs-toast');if(!el)return;el.textContent=message;el.hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>{if(el.isConnected)el.hidden=true;},2200);}
function search(query){
  const value=String(query||'').trim().slice(0,80);
  if(!value){document.querySelector('#xhs-search-input')?.focus();toast('请输入搜索内容');return;}
  ui.displayMode='搜索';ui.query=value;ui.draft=value;ui.searched=true;ui.searchTab='全部';feedScrollTop=0;feed();
}
function closeOverlay(){ui.overlay=null;document.querySelectorAll('.xhs-overlay,.xhs-overlay-backdrop,.xhs-sheet').forEach(x=>x.remove());}
root.addEventListener('click',async e=>{
  if(!document.body.classList.contains('stimulus-active'))return;
  const el=e.target.closest('[data-action]');if(!el)return;
  const name=el.dataset.action;
  if(name==='back'){
    if(ui.overlay){closeOverlay();return;}
    if(ui.view==='post'){rememberScroll();ui.returnView==='panel'?panel(ui.panelReturnNav):feed();return;}
    if(ui.view==='panel'){ui.panelReturn==='post'?post():feed();return;}
    if(ui.displayMode==='搜索'){
      if(ui.searched){ui.searched=false;ui.draft=ui.query;feedScrollTop=0;feed();return;}
      if(config.mode==='浏览'){ui.displayMode='浏览';feedScrollTop=0;feed();return;}
    }
    sceneIntro();return;
  }
  if(name==='panel-back'){if(ui.panelReturn==='post')post();else if(ui.panelReturn==='panel')panel(ui.panelReturnNav);else feed();return;}
  if(name==='open-search'){rememberScroll();ui.displayMode='搜索';ui.searched=false;ui.draft='';ui.query='';ui.searchTab='全部';feedScrollTop=0;feed();document.querySelector('#xhs-search-input')?.focus();return;}
  if(name==='clear-search'){const input=document.querySelector('#xhs-search-input');if(input){input.value='';ui.draft='';input.focus();document.querySelector('#xhs-suggestion-layer').innerHTML=suggestionsMarkup('');document.querySelector('#xhs-suggestion-layer').hidden=false;}return;}
  if(name==='suggestion'||name==='trend-search'||name==='location-search'){search(el.dataset.query||el.textContent);return;}
  if(name==='search-tab'){ui.searchTab=el.textContent.trim();feedScrollTop=0;feed();return;}
  if(name==='browse-tab'){ui.discoverTab=el.textContent.trim();feedScrollTop=0;feed();return;}
  if(name==='browse-top'){ui.discoverTop=el.textContent.includes('发现')?'发现':el.textContent.trim();feedScrollTop=0;feed();return;}
  if(name==='nav'){
    const nav=el.getAttribute('aria-label');
    if(nav==='发布'){showOverlay('composer');return;}
    if(nav==='首页'){ui.displayMode='浏览';ui.discoverTop='发现';feedScrollTop=0;feed();return;}
    rememberScroll();ui.panelReturn='feed';ui.panelReturnNav='首页';panel(nav);return;
  }
  if(name==='open-card'){
    rememberScroll();ui.returnView=ui.view;if(ui.view==='panel')ui.panelReturnNav=ui.nav;
    ui.currentPost=el.dataset.id||el.closest('[data-card]')?.dataset.card||'target';ui.photoIndex=0;postScrollTop=0;post();return;
  }
  if(name==='open-profile'){
    rememberScroll();ui.panelReturn=ui.view;ui.panelReturnNav=ui.nav;
    ui.profileAuthor=el.querySelector('strong')?.textContent||el.querySelector('.xhs-author')?.textContent||cards[ui.currentPost].author;
    panel('创作者主页');return;
  }
  if(name==='open-product'){
    rememberScroll();ui.panelReturn=ui.view;ui.panelReturnNav=ui.nav;
    ui.productId=el.dataset.id||'temple';ui.productName=el.querySelector('b')?.textContent||'旅行好物';panel('商品详情');return;
  }
  if(name==='toggle-follow'){
    const author=el.dataset.author||cards[ui.currentPost].author;
    ui.followed.has(author)?ui.followed.delete(author):ui.followed.add(author);redraw();return;
  }
  if(name==='toggle-like'||name==='toggle-bookmark'){
    const id=el.dataset.id||el.closest('[data-card]')?.dataset.card||ui.currentPost;
    const set=name==='toggle-like'?ui.liked:ui.saved;
    set.has(id)?set.delete(id):set.add(id);redraw();return;
  }
  if(name==='save-product'){ui.productSaved=!ui.productSaved;toast(ui.productSaved?'已收藏':'已取消收藏');return;}
  if(name==='share'){showOverlay('share');return;}
  if(name==='comment-open'){showOverlay('comments');return;}
  if(name==='image-open'){if(Date.now()<suppressImageClickUntil)return;showOverlay('viewer');return;}
  if(name==='close-overlay'){closeOverlay();return;}
  if(name==='copy-link'){
    try{await navigator.clipboard.writeText(location.href);toast('链接已复制');}catch{toast('请复制浏览器地址栏中的链接');}
    closeOverlay();return;
  }
  if(name==='photo-prev'||name==='photo-next'||name==='photo-index'){
    const max=ui.currentPost==='target'?4:0;
    ui.photoIndex=name==='photo-index'?Number(el.dataset.index):Math.max(0,Math.min(max,ui.photoIndex+(name==='photo-next'?1:-1)));
    updatePostPhoto(ui);return;
  }
  if(name==='continue'){if(ui.currentPost==='target'){rememberScroll();page=0;survey();}return;}
});
root.addEventListener('submit',e=>{
  if(!document.body.classList.contains('stimulus-active'))return;
  if(e.target.id==='xhs-search-form'){e.preventDefault();search(e.target.elements.namedItem('q').value);return;}
  if(e.target.id==='xhs-comment-form'){
    e.preventDefault();const value=e.target.elements.namedItem('comment').value.trim();if(!value)return;
    (ui.comments[ui.currentPost]??=[]).push(value.slice(0,200));showOverlay('comments');return;
  }
  if(e.target.id==='xhs-draft-form'){
    e.preventDefault();ui.draftNote=e.target.elements.namedItem('draft').value.slice(0,500);closeOverlay();toast('草稿已保存');
  }
});
root.addEventListener('focusin',e=>{if(e.target.id==='xhs-search-input'){
  const layer=document.querySelector('#xhs-suggestion-layer');if(layer){layer.innerHTML=suggestionsMarkup(e.target.value);layer.hidden=false;}
}});
root.addEventListener('input',e=>{if(e.target.id==='xhs-search-input'){
  ui.draft=e.target.value;
  const layer=document.querySelector('#xhs-suggestion-layer');if(layer){layer.innerHTML=suggestionsMarkup(e.target.value);layer.hidden=false;}
}});
let touchStart=null;
root.addEventListener('touchstart',e=>{if(e.target.closest('.xhs-carousel,.xhs-viewer'))touchStart={x:e.touches[0].clientX,y:e.touches[0].clientY};},{passive:true});
root.addEventListener('touchend',e=>{
  if(!touchStart)return;
  const dx=e.changedTouches[0].clientX-touchStart.x,dy=e.changedTouches[0].clientY-touchStart.y;touchStart=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3){const max=ui.currentPost==='target'?4:0;ui.photoIndex=Math.max(0,Math.min(max,ui.photoIndex+(dx<0?1:-1)));suppressImageClickUntil=Date.now()+350;updatePostPhoto(ui);}
},{passive:true});
let mouseStart=null;
root.addEventListener('pointerdown',e=>{
  if(e.pointerType==='mouse'&&e.target.closest('.xhs-carousel,.xhs-viewer'))mouseStart={x:e.clientX,y:e.clientY};
});
root.addEventListener('pointerup',e=>{
  if(!mouseStart)return;
  const dx=e.clientX-mouseStart.x,dy=e.clientY-mouseStart.y;mouseStart=null;
  if(Math.abs(dx)>48&&Math.abs(dx)>Math.abs(dy)*1.3){
    const max=ui.currentPost==='target'?4:0;
    ui.photoIndex=Math.max(0,Math.min(max,ui.photoIndex+(dx<0?1:-1)));
    suppressImageClickUntil=Date.now()+350;
    updatePostPhoto(ui);
  }
});
function likert(name,low='非常不同意',high='非常同意') {
  return `<fieldset class="likert"><legend class="sr-only">请选择1到7</legend><div class="scale"><span>${low}</span>${Array.from({length:7},(_,i)=>`<label><input type="radio" name="${name}" value="${i+1}" ${answers[name]===i+1?'checked':''}><span>${i+1}</span></label>`).join('')}<span>${high}</span></div></fieldset>`;
}
const pages = [
  {title:'情境与内容回忆',fields:['mode','label_recall','review_likelihood']},
  {title:'阅读后的互动意向',fields:scaleQuestions.slice(0,5).map(x=>x[0])},
  {title:'对创作投入的感受',fields:scaleQuestions.slice(5,10).map(x=>x[0])},
  {title:'对内容真实性的感受',fields:scaleQuestions.slice(10).map(x=>x[0])},
  {title:'基本信息',fields:['birth_year','gender','education','occupation','frequency']}
];
function survey() {
  let current=pages[page];
  let html='';
  if (page===0) {
    html += card(`<h2>Q1. 哪一项最能描述您在方才情境（并非日常生活）中使用小红书的方式？</h2>${likert('mode','完全随意浏览','完全搜索特定内容')}<p class="scale-note">2 以随意浏览为主 · 3 偏向随意浏览 · 4 随意浏览与搜索兼顾 · 5 偏向搜索特定内容 · 6 以搜索特定内容为主</p>`);
    html += card(`<h2>Q2.1 根据您的印象，刚才看到的帖子内容下方的标签上写了什么？</h2>${choice('label_recall',['AI参与创作','AI参与创作｜创作者已审核','没有留意或不记得'])}`);
    html += card(`<h2>Q2.2 根据您的印象，刚才看到的帖子经过创作者审核的可能性有多大？</h2>${likert('review_likelihood','完全没有','十分充分')}`);
  } else if (page<4) {
    for (const key of current.fields) {
      let question=scaleQuestions.find(x=>x[0]===key);
      html += card(`<h2>${question[1]}</h2>${likert(key)}`);
    }
  } else {
    html+=card(`<h2>Q1. 您的出生年份是</h2><input class="year" name="birth_year" type="number" inputmode="numeric" min="1900" max="${new Date().getFullYear()}" placeholder="例如：1998" value="${answers.birth_year||''}"> 年`);
    html+=card(`<h2>Q2. 您的性别是</h2>${choice('gender',['男','女'])}`);
    html+=card(`<h2>Q3. 您的最高学历是</h2>${choice('education',['高中及以下','大专','本科','硕士','博士及以上'])}`);
    html+=card(`<h2>Q4. 您的职业是</h2>${choice('occupation',occupation)}`);
    html+=card(`<h2>Q5. 过去一个月内，您使用小红书的频率是</h2>${choice('frequency',['1–5 天','6–10 天','11–20 天','21天及以上','每天'])}`);
  }
  shell(`第三步 · 问卷 ${page+1}/5`,current.title,html+errBox(),`<button class="secondary" id="back" type="button">上一步</button>${button(page===4?'提交问卷':'下一页')}`,`${55+page*9}%`);
  for(const name of current.fields) {
    if (answers[name]!==undefined && document.querySelector(`input[name="${name}"][type="radio"]`)) {
      let input=Array.from(document.querySelectorAll(`input[name="${name}"]`)).find(x=>x.value===String(answers[name]));
      if(input) input.checked=true;
    }
  }
  document.querySelector('#back').onclick=()=>{saveCurrent(false);if(page===0)post();else{page--;survey();}};
  document.querySelector('#next').onclick=async function() {
    if (!saveCurrent(true)) return;
    if(page<4) { page++;survey(); return; }
    this.disabled=true;
    try { await submitResponse(slug,recordId,answers); done(); }
    catch(e) { this.disabled=false;error(e.message); }
  };
}
function saveCurrent(required) {
  for(const name of pages[page].fields) {
    let input=document.querySelector(`input[name="${name}"][type="radio"]:checked`);
    let val=name==='birth_year'?document.querySelector('input[name="birth_year"]').value:input?.value;
    if(!val) { if(required) error('请完成本页全部题目。'); return false; }
    if(name==='birth_year') {
      val=Number(val);
      if(!Number.isInteger(val)||val<1900||val>new Date().getFullYear()) {if(required)error('请输入有效的四位出生年份。');return false;}
    } else if(['mode','review_likelihood',...scaleQuestions.map(x=>x[0])].includes(name)) val=Number(val);
    answers[name]=val;
  }
  return true;
}
function done() { shell('作答完成','感谢您的参与', '<p class="lead">您的回答已成功提交。感谢您认真阅读并分享真实感受。</p>','', '100%'); }
if(config) welcome(); else root.textContent='实验链接无效';
