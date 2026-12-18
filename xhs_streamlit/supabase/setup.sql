-- 在 Supabase SQL Editor 执行。只有管理员可读取答卷；受试者仅能调用两个 RPC。
create table if not exists public.experiment_admins (
  user_id uuid primary key references auth.users(id) on delete cascade
);

create table if not exists public.responses (
  id uuid primary key default gen_random_uuid(),
  condition text not null check (condition in ('search-basic','search-reviewed','browse-basic','browse-reviewed')),
  context text not null,
  disclosure text not null,
  started_at timestamptz not null default now(),
  submitted_at timestamptz,
  screen1 text not null check (screen1 in ('是','否')),
  screen2 text not null check (screen2 in ('是','否')),
  answers_json jsonb,
  duration_sec integer
);
create index if not exists responses_started_at_idx on public.responses(started_at desc);
create index if not exists responses_condition_idx on public.responses(condition,submitted_at);

alter table public.experiment_admins enable row level security;
alter table public.responses enable row level security;
revoke all on public.experiment_admins from anon, authenticated;
revoke all on public.responses from anon, authenticated;
grant select on public.experiment_admins to authenticated;
grant select on public.responses to authenticated;

drop policy if exists admin_self on public.experiment_admins;
create policy admin_self on public.experiment_admins for select to authenticated
using (user_id = (select auth.uid()));

drop policy if exists admin_read_responses on public.responses;
create policy admin_read_responses on public.responses for select to authenticated
using (exists (select 1 from public.experiment_admins a where a.user_id = (select auth.uid())));

create or replace function public.start_response(p_condition text,p_screen1 text,p_screen2 text)
returns uuid language plpgsql security definer set search_path = '' as $$
declare v_id uuid;
begin
  if p_condition not in ('search-basic','search-reviewed','browse-basic','browse-reviewed')
     or p_screen1 not in ('是','否') or p_screen2 not in ('是','否')
     or p_condition is null or p_screen1 is null or p_screen2 is null then
    raise exception 'Invalid screening input';
  end if;
  insert into public.responses(condition,context,disclosure,screen1,screen2)
  values (p_condition,
    case when p_condition like 'search-%' then '搜索' else '浏览' end,
    case when p_condition like '%-reviewed' then '披露审核' else '未披露审核' end,
    p_screen1,p_screen2)
  returning id into v_id;
  return v_id;
end;
$$;

create or replace function public.submit_response(p_id uuid,p_condition text,p_answers jsonb)
returns boolean language plpgsql security definer set search_path = '' as $$
declare
  v_key text;
  v_numeric_keys text[] := array['mode','review_likelihood','q3','q4','q5','q6','q7','q8','q9','q10','q11','q12','q13','q14','q15','q16'];
  v_updated integer;
begin
  if p_id is null or p_condition not in ('search-basic','search-reviewed','browse-basic','browse-reviewed')
     or p_answers is null or jsonb_typeof(p_answers) <> 'object'
     or (select count(*) from jsonb_object_keys(p_answers)) <> 22 then
    raise exception 'Invalid response';
  end if;
  foreach v_key in array v_numeric_keys loop
    if coalesce(jsonb_typeof(p_answers->v_key),'missing') <> 'number'
       or coalesce(p_answers->>v_key,'') !~ '^[1-7]$' then
      raise exception 'Invalid scale value: %',v_key;
    end if;
  end loop;
  if coalesce(jsonb_typeof(p_answers->'birth_year'),'missing') <> 'number'
     or coalesce(p_answers->>'birth_year','') !~ '^[0-9]{4}$' then
    raise exception 'Invalid birth year';
  end if;
  if (p_answers->>'birth_year')::integer not between 1900 and extract(year from now())::integer then
    raise exception 'Invalid birth year';
  end if;
  if (p_answers->>'label_recall') not in ('AI参与创作','AI参与创作｜创作者已审核','没有留意或不记得')
     or (p_answers->>'gender') not in ('男','女')
     or (p_answers->>'education') not in ('高中及以下','大专','本科','硕士','博士及以上')
     or (p_answers->>'occupation') not in ('学生','企业、公司职员','公务员、事业单位人员','教师、科研人员','医护人员','自由职业者、个体经营者','退休人员','暂无职业、待业','其他')
     or (p_answers->>'frequency') not in ('1–5 天','6–10 天','11–20 天','21天及以上','每天') then
    raise exception 'Invalid option';
  end if;
  -- 防止缺失的字符串字段利用 NULL 绕过上面的 NOT IN 判断。
  foreach v_key in array array['label_recall','gender','education','occupation','frequency'] loop
    if coalesce(jsonb_typeof(p_answers->v_key),'missing') <> 'string' then
      raise exception 'Missing option: %',v_key;
    end if;
  end loop;
  update public.responses
  set answers_json=p_answers, submitted_at=now(),
      duration_sec=greatest(0, floor(extract(epoch from now()-started_at))::integer)
  where id=p_id and condition=p_condition and submitted_at is null;
  get diagnostics v_updated = row_count;
  return v_updated = 1;
end;
$$;

revoke all on function public.start_response(text,text,text) from public;
revoke all on function public.submit_response(uuid,text,jsonb) from public;
grant execute on function public.start_response(text,text,text) to anon, authenticated;
grant execute on function public.submit_response(uuid,text,jsonb) to anon, authenticated;

-- 完成管理员账号创建后，在 SQL Editor 单独执行：
-- insert into public.experiment_admins(user_id) values ('在 Authentication → Users 中复制的管理员 UUID');
