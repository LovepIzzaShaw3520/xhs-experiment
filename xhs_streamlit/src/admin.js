import {isDemo,appUrl,currentAdmin,adminLogin,adminLogout,readAllRows} from './data.js';
import {STACKBLITZ_PROJECT_URL} from './config.js';
const target=document.querySelector('#app');
const slugs=['search-basic','search-reviewed','browse-basic','browse-reviewed'];
const labels={'search-basic':'搜索 × 未披露审核','search-reviewed':'搜索 × 披露审核','browse-basic':'浏览 × 未披露审核','browse-reviewed':'浏览 × 披露审核'};
function groupUrl(slug) {
  if (isDemo && STACKBLITZ_PROJECT_URL) return STACKBLITZ_PROJECT_URL + '?initialpath=' + encodeURIComponent('/e/' + slug);
  return appUrl + '#/e/' + slug;
}
const metrics={'互动意向（Q3–Q7）':[3,4,5,6,7],'创作投入感知（Q8–Q12）':[8,9,10,11,12],'真实性感知（Q13–Q16）':[13,14,15,16]};
const fields=['id','condition','context','disclosure','started_at','submitted_at','duration_sec','screen1','screen2','mode','label_recall','review_likelihood',...Array.from({length:14},(_,i)=>'q'+(i+3)),'birth_year','gender','education','occupation','frequency','attention_correct','engagement_mean','effort_mean','authenticity_mean'];
function mean(v){return v.length? v.reduce((a,b)=>a+b,0)/v.length:null;}
function sd(v){let m=mean(v);return v.length>1?Math.sqrt(v.reduce((a,b)=>a+(b-m)**2,0)/(v.length-1)):null;}
function fmt(v){return v===null?'—':v.toFixed(2);}
function escapeHTML(v){return String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));}
function summarize(rows){
  const result={};
  for(const s of slugs){
    const group=rows.filter(r=>r.condition===s),done=group.filter(r=>r.submitted_at&&r.answers_json);
    const answers=done.map(r=>r.answers_json);
    const means={},sds={},items={};
    for(const [key,indices] of Object.entries(metrics)){
      const scores=answers.map(a=>mean(indices.map(i=>Number(a['q'+i]))));
      means[key]=mean(scores);sds[key]=sd(scores);
    }
    for(const key of ['mode','review_likelihood',...Array.from({length:14},(_,i)=>'q'+(i+3))]) items[key]=mean(answers.map(a=>Number(a[key])));
    const expected=s.endsWith('reviewed')?'AI参与创作｜创作者已审核':'AI参与创作';
    result[s]={started:group.length,completed:done.length,screen1_yes:done.filter(r=>r.screen1==='是').length,screen2_yes:done.filter(r=>r.screen2==='是').length,attention_correct:answers.filter(a=>a.label_recall===expected).length,means,sds,items};
  }
  return result;
}
function contrast(d,key){
  const m=s=>d[s].means[key];
  if(slugs.some(s=>m(s)===null)) return '<p class="muted">四组都有完成样本后显示。</p>';
  return `<div class="contrast"><div>搜索 − 浏览<strong>${fmt(((m('search-basic')+m('search-reviewed'))-(m('browse-basic')+m('browse-reviewed')))/2)}</strong></div><div>披露 − 未披露<strong>${fmt(((m('search-reviewed')+m('browse-reviewed'))-(m('search-basic')+m('browse-basic')))/2)}</strong></div><div>交互差值<strong>${fmt((m('search-reviewed')-m('search-basic'))-(m('browse-reviewed')-m('browse-basic')))}</strong></div></div>`;
}
function csv(rows,condition){
  const selected=condition==='all'?rows:rows.filter(r=>r.condition===condition);
  const record=r=>{
    const a=r.answers_json||{};const out={...r,...a};
    if(r.submitted_at&&r.answers_json){
      const expected=r.condition.endsWith('reviewed')?'AI参与创作｜创作者已审核':'AI参与创作';
      out.attention_correct=Number(a.label_recall===expected);
      [out.engagement_mean,out.effort_mean,out.authenticity_mean]=Object.values(metrics).map(indices=>mean(indices.map(i=>Number(a['q'+i]))).toFixed(3));
    }
    return fields.map(f=>{const v=out[f]??'';return `"${String(v).replaceAll('"','""')}"`;}).join(',');
  };
  return '\ufeff'+[fields.join(','),...selected.map(record)].join('\r\n');
}
function login(message=''){
  target.innerHTML=`<div class="panel login"><h1>实验管理台</h1><p class="muted">使用 Supabase 中已授权的管理员邮箱和密码登录。</p><form id="login"><input name="email" type="email" placeholder="管理员邮箱" autocomplete="username" required><input name="password" type="password" placeholder="密码" autocomplete="current-password" required><button class="primary">登录</button><p class="error" id="login-error" ${message?'':'hidden'}>${escapeHTML(message)}</p></form></div>`;
  target.querySelector('form').onsubmit=async e=>{e.preventDefault();const form=e.target;const button=form.querySelector('button');button.disabled=true;
    try{await adminLogin(form.elements.namedItem('email').value,form.elements.namedItem('password').value);await refresh();}
    catch(err){target.querySelector('#login-error').textContent=err.message;target.querySelector('#login-error').hidden=false;button.disabled=false;}
  };
}
async function refresh(){
  if(!await currentAdmin())return login();
  let rows;try{rows=await readAllRows();}catch(e){target.innerHTML=`<div class="panel"><h1>数据读取失败</h1><p class="error">${escapeHTML(e.message)}</p><button class="secondary" id="retry">重试</button></div>`;target.querySelector('#retry').onclick=refresh;return;}
  const data=summarize(rows);
  target.innerHTML=`<div class="topline"><div><h1>实验管理台</h1><p class="muted">实验一 · 小红书攻略阅读 · 2 × 2 独立链接</p></div><button class="secondary" id="logout">${isDemo?'演示模式':'退出登录'}</button></div>
  ${isDemo?'<div class="demo-note">当前是演示模式：答卷只保存在本浏览器，不会汇集其他受试者的回答。正式收样前必须配置 Supabase。</div>':''}
  <div class="panel"><h2>四组问卷链接</h2><p class="muted">以下是四个 StackBlitz 演示入口。它们可分别进入指定组，但当前演示模式的答卷仍只保存在各受试者自己的浏览器中。正式发放请配置 Supabase、部署到稳定域名，并填写 PUBLIC_APP_URL。</p><div class="tablewrap"><table><thead><tr><th>条件</th><th>链接</th><th>进入</th><th>完成</th><th>尾标回忆正确</th></tr></thead><tbody>${slugs.map(s=>`<tr><td>${labels[s]}</td><td><a href="${escapeHTML(groupUrl(s))}" target="_blank" rel="noopener">${escapeHTML(groupUrl(s))}</a><a class="copy" href="#" data-copy="${s}">复制链接</a></td><td>${data[s].started}</td><td>${data[s].completed}</td><td>${data[s].attention_correct} / ${data[s].completed}</td></tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><h2>分组描述统计</h2><p class="muted">每名参与者的题项先取均值，再计算组均值 ± 样本标准差。单人组只显示均值；两道筛选题均不排除作答。</p><div class="tablewrap"><table><thead><tr><th>条件</th><th>完成</th><th>筛选1“是”</th><th>筛选2“是”</th>${Object.keys(metrics).map(k=>`<th>${k}</th>`).join('')}</tr></thead><tbody>${slugs.map(s=>`<tr><td>${labels[s]}</td><td>${data[s].completed}</td><td>${data[s].screen1_yes}</td><td>${data[s].screen2_yes}</td>${Object.keys(metrics).map(k=>`<td>${fmt(data[s].means[k])}${data[s].sds[k]===null?'':' ± '+fmt(data[s].sds[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><h2>逐题均值</h2><div class="tablewrap"><table><thead><tr><th>题目</th>${slugs.map(s=>`<th>${labels[s]}</th>`).join('')}</tr></thead><tbody>${['mode','review_likelihood',...Array.from({length:14},(_,i)=>'q'+(i+3))].map(k=>`<tr><td>${k==='mode'?'情境方式 Q1':k==='review_likelihood'?'审核可能性 Q2.2':k.toUpperCase()}</td>${slugs.map(s=>`<td>${fmt(data[s].items[k])}</td>`).join('')}</tr>`).join('')}</tbody></table></div></div>
  <div class="panel"><h2>描述性效应差值</h2><p class="muted">交互差值 =（搜索披露 − 搜索未披露）−（浏览披露 − 浏览未披露）。没有进行显著性检验。</p>${Object.keys(metrics).map(k=>`<h3>${k}</h3>${contrast(data,k)}`).join('')}</div>
  <div class="panel"><h2>数据导出</h2><p class="muted">一名受试者一行，含筛选题、全部题项、答题时长、复合均值和尾标回忆判断。未完成答卷保留为空值。</p><div class="toolbar"><select id="filter"><option value="all">全部四组</option>${slugs.map(s=>`<option value="${s}">${labels[s]}</option>`).join('')}</select><button id="export">导出 CSV</button><button id="refresh">刷新数据</button></div></div>`;
  target.querySelector('#logout').onclick=async()=>{if(isDemo)return;await adminLogout();login();};
  target.querySelector('#refresh').onclick=refresh;
  target.querySelector('#export').onclick=()=>{const text=csv(rows,target.querySelector('#filter').value),url=URL.createObjectURL(new Blob([text],{type:'text/csv;charset=utf-8'})),a=document.createElement('a');a.href=url;a.download='xhs_experiment.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),3000);};
  target.querySelectorAll('[data-copy]').forEach(a=>a.onclick=async e=>{e.preventDefault();try{await navigator.clipboard.writeText(appUrl+'#/e/'+a.dataset.copy);a.textContent='已复制';}catch{a.textContent='请复制上方链接';}});
}
refresh();
