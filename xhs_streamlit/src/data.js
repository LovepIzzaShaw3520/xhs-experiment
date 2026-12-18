import {createClient} from '@supabase/supabase-js';
import {SUPABASE_URL,SUPABASE_PUBLISHABLE_KEY,PUBLIC_APP_URL} from './config.js';

export const isDemo = !SUPABASE_URL || !SUPABASE_PUBLISHABLE_KEY;
export const appUrl = (PUBLIC_APP_URL || location.origin + location.pathname).replace(/\/$/, '');
const client = isDemo ? null : createClient(SUPABASE_URL, SUPABASE_PUBLISHABLE_KEY);
const DEMO_KEY = 'xhs_experiment_demo_records_v1';
const CONDITIONS = {
  'search-basic':['搜索','未披露审核'], 'search-reviewed':['搜索','披露审核'],
  'browse-basic':['浏览','未披露审核'], 'browse-reviewed':['浏览','披露审核']
};

function readDemo() { try{return JSON.parse(localStorage.getItem(DEMO_KEY)||'[]');}catch{return [];} }
function saveDemo(rows) { localStorage.setItem(DEMO_KEY,JSON.stringify(rows)); }

export async function startResponse(condition,screen1,screen2) {
  if (!CONDITIONS[condition] || !['是','否'].includes(screen1) || !['是','否'].includes(screen2)) throw new Error('筛选题数据无效');
  if (isDemo) {
    const id=crypto.randomUUID();
    const rows=readDemo();
    rows.push({id,condition,context:CONDITIONS[condition][0],disclosure:CONDITIONS[condition][1],screen1,screen2,started_at:new Date().toISOString(),submitted_at:null,answers_json:null,duration_sec:null});
    saveDemo(rows); return id;
  }
  const {data,error}=await client.rpc('start_response',{p_condition:condition,p_screen1:screen1,p_screen2:screen2});
  if(error) throw new Error('建立作答记录失败：'+error.message);
  return data;
}

export async function submitResponse(condition,id,answers) {
  if (isDemo) {
    const rows=readDemo(), row=rows.find(r=>r.id===id && r.condition===condition);
    if(!row || row.submitted_at) throw new Error('作答记录已失效或已经提交');
    row.answers_json=answers; row.submitted_at=new Date().toISOString();
    row.duration_sec=Math.max(0,Math.floor((Date.now()-Date.parse(row.started_at))/1000));
    saveDemo(rows); return;
  }
  const {data,error}=await client.rpc('submit_response',{p_id:id,p_condition:condition,p_answers:answers});
  if(error) throw new Error('提交失败：'+error.message);
  if(!data) throw new Error('作答记录已经提交或不属于此链接');
}

export async function currentAdmin() {
  if (isDemo) return true;
  const {data,error}=await client.auth.getUser();
  if(error || !data.user) return false;
  const {data:rows,error:readError}=await client.from('experiment_admins').select('user_id').eq('user_id',data.user.id).limit(1);
  return !readError && !!rows?.length;
}

export async function adminLogin(email,password) {
  if (isDemo) return;
  const {error}=await client.auth.signInWithPassword({email,password});
  if(error) throw new Error('账号或密码错误');
  if(!await currentAdmin()) {await client.auth.signOut();throw new Error('此账号尚未被授权为实验管理员');}
}

export async function adminLogout() { if(!isDemo) await client.auth.signOut(); }

export async function readAllRows() {
  if (isDemo) return readDemo();
  if(!await currentAdmin()) throw new Error('请先使用管理员账号登录');
  let rows=[], offset=0, pageSize=500;
  while(true) {
    const {data,error}=await client.from('responses').select('*').order('started_at',{ascending:false}).range(offset,offset+pageSize-1);
    if(error) throw new Error('读取答卷失败：'+error.message);
    rows.push(...data);
    if(data.length<pageSize) return rows;
    offset+=pageSize;
  }
}
