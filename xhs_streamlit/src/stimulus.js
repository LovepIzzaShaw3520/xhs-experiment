// The supplied screenshots are used only as photographic source material.
// Interface text, controls, cards, and the post itself are live HTML/SVG.
const crops={
  beach:['search.webp','16 175 282 356'], temple:['search.webp','310 176 271 380'],
  street:['search.webp','16 682 283 383'], sunset:['search.webp','310 711 271 369'],
  lantern:['browse.webp','309 158 277 381'], lighthouse:['browse.webp','310 687 276 380'],
  beachFull:['basic.webp','4 77 485 589']
};
const paths={
  back:'<path d="M15.5 4.5 8 12l7.5 7.5"/>',
  search:'<circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 5 5"/>',
  heart:'<path d="M20.8 8.4c0 4.3-8.8 10-8.8 10s-8.8-5.7-8.8-10a4.5 4.5 0 0 1 8.8-1.2 4.5 4.5 0 0 1 8.8 1.2Z"/>',
  share:'<path d="M13.5 4.2v4.3C7.3 8.5 3.5 12 3 19.5c2.6-4 6.1-5.5 10.5-5.5v4.1L21 11Z"/>',
  bookmark:'<path d="M5.5 3.8h13v16.5L12 16.1l-6.5 4.2Z"/>',
  comment:'<path d="M20.5 11.6c0 4.4-3.7 7.8-8.4 7.8a9.7 9.7 0 0 1-3.7-.7l-4.4 1.6 1.1-4A7.4 7.4 0 0 1 3.6 11.6c0-4.4 3.7-7.8 8.5-7.8s8.4 3.4 8.4 7.8Z"/>',
  home:'<path d="m3 10 9-7 9 7v10h-6v-6H9v6H3Z"/>',
  bag:'<path d="M4.5 8.5h15l-1.2 12H5.7Z"/><path d="M8.5 9V7a3.5 3.5 0 0 1 7 0v2"/>',
  user:'<circle cx="12" cy="8" r="3.5"/><path d="M4.5 20c.1-4.2 3.1-6.3 7.5-6.3s7.4 2.1 7.5 6.3"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  chevron:'<path d="m9 5 7 7-7 7"/>',
  close:'<path d="M5 5 19 19M19 5 5 19"/>',
  pin:'<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z"/><circle cx="12" cy="10" r="2"/>'
};
export const escapeHTML=v=>String(v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function icon(name,size=22){return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name]}</svg>`;}
export function photo(name,extra=''){
  const [file,box]=crops[name], [width,height]=(file==='basic.webp'?'493 1299':'598 1213').split(' ');
  return `<svg class="xhs-photo ${extra}" viewBox="${box}" preserveAspectRatio="xMidYMid slice" role="img" aria-label="旅行照片"><image href="/static/${file}" width="${width}" height="${height}"/></svg>`;
}
export const cards={
  target:{id:'target',photo:'beach',title:'鼓浪屿｜不做攻略真的走到腿软!',author:'小岛漫游日记',likes:'2.4万',avatar:'avatar-sea',keywords:'鼓浪屿 厦门 旅游 攻略 海边 沙滩'},
  temple:{id:'temple',photo:'temple',title:'厦门鼓浪屿2天1夜慢游攻略',author:'厦门慢游记',likes:'1779',avatar:'avatar-garden',keywords:'鼓浪屿 厦门 旅游 攻略 景点'},
  street:{id:'street',photo:'street',title:'鼓浪屿老别墅街拍指南',author:'街拍小栈',likes:'2.4万',avatar:'avatar-street',keywords:'鼓浪屿 厦门 街拍 拍照'},
  sunset:{id:'sunset',photo:'sunset',title:'日落轮渡视角，建议收藏',author:'城市漫步君',likes:'3.3万',avatar:'avatar-sunset',keywords:'鼓浪屿 厦门 日落 轮渡 海边'},
  lantern:{id:'lantern',photo:'lantern',title:'走进古城，连风都有故事感',author:'冬日游记',likes:'3564',avatar:'avatar-street',keywords:'古城 夜景 旅行'},
  lighthouse:{id:'lighthouse',photo:'lighthouse',title:'自驾这条线，窗外全是风景',author:'公路旅人',likes:'2015',avatar:'avatar-sea',keywords:'自驾 海边 灯塔 旅行'},
  quote:{id:'quote',photo:'quote',title:'慢旅行真的很治愈',author:'旅行手账',likes:'319',avatar:'avatar-sunset',keywords:'慢旅行 治愈'}
};
const searchOrder=['target','temple','street','sunset','lantern','lighthouse'];
const browseOrder=['target','lantern','quote','lighthouse','street','sunset'];
export const photoOrder=['beachFull','temple','street','sunset','lighthouse'];
const searchTabs=['全部','用户','商品','图片','视频','问点点'];
const discoverTabs=['推荐','RED','直播','热点','短剧','穿搭'];
const action=(name,label,content,extra='')=>`<button type="button" data-action="${name}" class="${extra}" aria-label="${escapeHTML(label)}">${content}</button>`;
function picture(entry){return entry.photo==='quote'?'<div class="xhs-quote"><span>“</span><strong>这次旅行，<br>把时间还给<br>自己</strong><i>—</i></div>':photo(entry.photo);}
function card(id,state){
  const e=cards[id], liked=state.liked.has(id);
  return `<article class="xhs-card" data-card="${id}">${action('open-card',`打开${e.title}`,`${picture(e)}<span class="xhs-card-title">${e.title}</span>`,'xhs-card-open'+(id==='target'?' xhs-target':''))}<div class="xhs-card-meta">${action('open-profile',`查看${e.author}主页`,`<span class="xhs-mini-avatar ${e.avatar}"></span><span class="xhs-author">${e.author}</span>`,'xhs-author-btn')}<button type="button" data-action="toggle-like" data-id="${id}" aria-pressed="${liked}" class="xhs-card-like ${liked?'selected':''}" aria-label="${liked?'取消点赞':'点赞'}${e.title}">${icon('heart',16)} ${e.likes}</button></div></article>`;
}
function nav(state){return `<nav class="xhs-nav" aria-label="底部导航">${[['首页','home'],['购物','bag'],['发布','plus'],['消息','comment'],['我','user']].map(([name,ico])=>action('nav',name,`${icon(ico,name==='发布'?24:23)}${name==='发布'?'':`<small>${name}</small>`}`,`xhs-nav-item ${state.nav===name?'current':''} ${name==='发布'?'xhs-create':''}`)+'' ).join('')}</nav>`;}
function searchHeader(state){
  const query=escapeHTML(state.draft);
  return `<div class="xhs-search-header">${action('back','返回',icon('back',23),'xhs-back')}<form id="xhs-search-form" class="xhs-search-field"><input id="xhs-search-input" name="q" value="${query}" placeholder="搜索你感兴趣的内容" autocomplete="off" aria-label="搜索内容"><button type="button" data-action="clear-search" class="search-close" aria-label="清空搜索">×</button><button type="submit" class="xhs-search-submit">搜索</button></form></div>${state.searched?`<div class="xhs-search-tabs">${searchTabs.map(t=>action('search-tab',t,escapeHTML(t),state.searchTab===t?'active':'')).join('')}</div>`:''}`;
}
function browseHeader(state){return `<div class="xhs-discover-header">${action('back','返回',icon('back',22),'xhs-back')}${['关注','发现','定位'].map(t=>action('browse-top',t,escapeHTML(t),state.discoverTop===t?'active':'')).join('')}${action('open-search','打开搜索',icon('search',23),'xhs-search-icon')}</div><div class="xhs-discover-tabs">${discoverTabs.map(t=>action('browse-tab',t,escapeHTML(t),state.discoverTab===t?'active':'')).join('')}</div>`;}
function columns(ids,state){
  const left=ids.filter((_,i)=>i%2===0),right=ids.filter((_,i)=>i%2===1);
  return `<div class="xhs-columns"><div class="xhs-column">${left.map(id=>card(id,state)).join('')}</div><div class="xhs-column">${right.map(id=>card(id,state)).join('')}</div></div>`;
}
function searchMatches(query){
  const q=query.trim().toLowerCase().replace(/\s/g,'');
  if(!q)return searchOrder;
  if(q.includes('鼓浪屿')||q.includes('厦门'))return searchOrder.filter(id=>['target','temple','street','sunset'].includes(id));
  return searchOrder.filter(id=>(cards[id].title+' '+cards[id].author+' '+cards[id].keywords).toLowerCase().replace(/\s/g,'').includes(q));
}
function searchResults(state){
  if(!state.searched)return `<div class="xhs-search-landing"><div class="xhs-label">猜你想搜</div>${['厦门鼓浪屿旅游攻略','鼓浪屿一日游路线','鼓浪屿拍照机位','厦门周末去哪'].map(q=>`<button type="button" data-action="suggestion" data-query="${q}">${icon('search',17)}<span>${q}</span>${icon('chevron',15)}</button>`).join('')}</div>`;
  const ids=searchMatches(state.query);
  if(state.searchTab==='用户'){
    const users=[...new Map(ids.map(id=>[cards[id].author,cards[id]])).values()];
    return users.length?`<div class="xhs-user-list">${users.map(e=>`<div class="xhs-user-row">${action('open-profile',`查看${e.author}主页`,`<span class="xhs-mini-avatar ${e.avatar}"></span><span><strong>${e.author}</strong><small>旅行与生活 · ${e.title}</small></span>`,'xhs-user-link')}<button type="button" class="xhs-follow" data-action="toggle-follow" data-author="${e.author}">${state.followed.has(e.author)?'已关注':'关注'}</button></div>`).join('')}</div>`:emptyResults(state.query);
  }
  if(state.searchTab==='商品')return `<div class="xhs-section-head">与“${escapeHTML(state.query)}”相关的旅行好物</div><div class="xhs-product-grid">${[['temple','轻便旅行收纳袋','出行准备'],['street','舒适步行鞋','步行装备'],['sunset','便携拍照小包','旅行用品']].map(([id,name,type])=>`<button type="button" data-action="open-product" data-id="${id}" class="xhs-product">${photo(cards[id].photo)}<b>${name}</b><small>${type} · 查看详情</small></button>`).join('')}</div>`;
  if(state.searchTab==='问点点')return `<div class="xhs-ai-answer"><span class="xhs-ai-dot">A</span><h2>问点点 · 鼓浪屿怎么玩？</h2><p>从内厝澳码头上岛，沿海边慢慢走到三丘田码头。想看更具体的路线，可以打开下面的攻略。</p>${action('open-card','打开鼓浪屿攻略',`${photo('beach')}<span>鼓浪屿｜不做攻略真的走到腿软! ${icon('chevron',17)}</span>`,'xhs-ai-result')}</div>`;
  if(state.searchTab==='视频')return `<div class="xhs-section-head">视频 · ${escapeHTML(state.query)}</div>${columns(ids.filter(id=>id!=='target').slice(0,4),state)}`;
  if(!ids.length)return emptyResults(state.query);
  return `<div class="xhs-result-info">与“${escapeHTML(state.query)}”相关的笔记</div>${columns(state.searchTab==='图片'?ids.filter(id=>id!=='quote'):ids,state)}<div class="xhs-list-end">已经看到这里啦 · 继续发现好内容</div>`;
}
function emptyResults(query){return `<div class="xhs-empty">${icon('search',34)}<strong>暂时没有找到相关内容</strong><p>换个关键词试试，或者看看鼓浪屿攻略</p><button type="button" data-action="suggestion" data-query="厦门鼓浪屿旅游攻略">搜索鼓浪屿攻略</button></div>`;}
function browseResults(state){
  if(state.discoverTop==='关注'){
    const ids=browseOrder.filter(id=>state.followed.has(cards[id].author));
    return ids.length?columns(ids,state):`<div class="xhs-empty">${icon('heart',34)}<strong>还没有关注的旅行创作者</strong><p>去发现页看看感兴趣的笔记吧</p>${action('browse-top','返回发现','去发现页','xhs-inline-action')}</div>`;
  }
  if(state.discoverTop==='定位')return `<div class="xhs-location"><div class="xhs-section-head">当前城市 · 厦门</div>${['鼓浪屿','厦门大学','中山路','环岛路'].map(q=>`<button data-action="location-search" data-query="${q}" type="button">${icon('pin',19)}<span>${q}</span>${icon('chevron',16)}</button>`).join('')}</div>`;
  let ids=browseOrder;
  if(state.discoverTab==='RED')ids=['target','temple','street','sunset'];
  if(state.discoverTab==='直播')ids=['lantern','lighthouse','sunset'];
  if(state.discoverTab==='热点')return `<div class="xhs-trending"><h2>大家都在看</h2>${['鼓浪屿不绕路攻略','厦门两天一夜怎么玩','日落海边拍照','周末旅行路线'].map((q,i)=>`<button type="button" data-action="trend-search" data-query="${i===0?'鼓浪屿':q}"><b>${i+1}</b><span>${q}</span>${icon('chevron',16)}</button>`).join('')}</div>`;
  if(state.discoverTab==='短剧')ids=['lantern','quote','target'];
  if(state.discoverTab==='穿搭')ids=['street','temple','sunset'];
  return `${columns(ids,state)}<div class="xhs-list-end">已经看到这里啦 · 继续发现好内容</div>`;
}
export function feedMarkup(state){
  const search=state.displayMode==='搜索';
  return `<section class="mobile-app" aria-label="小红书风格${state.displayMode}页面"><div class="xhs-status"><span>9:41</span><span class="status-right">●●● ◕ ▰</span></div>${search?searchHeader(state):browseHeader(state)}<div class="xhs-scroll" id="feed-scroll">${search?searchResults(state):browseResults(state)}</div>${nav(state)}<div id="xhs-suggestion-layer" hidden></div><div id="xhs-toast" role="status" hidden></div></section>`;
}
function targetContent(){return `<div class="xhs-article"><h1>鼓浪屿｜不做攻略真的走到腿软!</h1><p class="xhs-subtitle">这条单向路线少绕路，节奏舒服✨</p><p>🗺️ 路线｜内厝澳进，三丘田出，不走回头路<br>内厝澳码头 → 美华沙滩 → 港仔后沙滩 → 菽庄花园 → 大德记浴场 → 皓月园 → 龙头路小吃区 → 最美转角 → 三丘田码头</p><p class="xhs-section-title">📸 打卡小点评</p><ul><li>美华沙滩：人少沙细，安静舒服，适合慢慢拍照</li><li>大德记浴场：强推！下午3-4点去最合适，礁石机位能拍到双子塔，海风很治愈</li><li>菽庄花园：海上园林，里面还有钢琴博物馆，值得停留逛逛</li><li>皓月园：拍郑成功雕像记得去廊桥，登顶反而不好拍全景</li><li>最美转角：白天排队很长，想拍干净画面建议等到晚上7点之后</li></ul><p class="xhs-tags">#鼓浪屿 #厦门旅游 #鼓浪屿攻略 #鼓浪屿一日游 #厦门拍照 #周末去哪</p><div class="xhs-ai-tag"><span class="xhs-ai-dot">A</span> AI 参与创作 <span id="review-text"></span></div><div class="xhs-continue"><p>已阅读这篇攻略？</p>${action('continue','下一步填写问卷','下一步 · 填写问卷','xhs-continue-btn')}</div></div>`;}
function otherContent(entry){return `<div class="xhs-article"><h1>${entry.title}</h1><p class="xhs-subtitle">${entry.author} · 旅行记录</p><p>沿着路慢慢走，风景就在眼前。喜欢这篇笔记的话，可以收藏起来，下次出行再看。</p><p class="xhs-tags">#旅行日记 #厦门旅游 #周末去哪</p><div class="xhs-continue">${action('back','返回列表','返回列表','xhs-continue-btn')}</div></div>`;}
function postNav(state,id){const liked=state.liked.has(id),saved=state.saved.has(id);return `<div class="xhs-post-bottom">${action('comment-open','发表评论','说点什么...','xhs-comment-placeholder')}${action('toggle-like',liked?'取消点赞':'点赞',`${icon('heart',23)}<small>${liked?'已赞':cards[id].likes}</small>`,`xhs-post-action ${liked?'selected':''}`)}${action('toggle-bookmark',saved?'取消收藏':'收藏',`${icon('bookmark',23)}<small>${saved?'已收藏':'收藏'}</small>`,`xhs-post-action ${saved?'selected':''}`)}${action('comment-open','查看评论',`${icon('comment',23)}<small>评论</small>`,'xhs-post-action')}</div>`;}
export function postMarkup(state,reviewed){
  const id=state.currentPost,e=cards[id],followed=state.followed.has(e.author);
  const photos=id==='target'?photoOrder:[e.photo==='quote'?'beach':e.photo];
  return `<section class="mobile-app" aria-label="${escapeHTML(e.title)}帖子详情"><div class="xhs-status"><span>9:41</span><span class="status-right">●●● ◕ ▰</span></div><div class="xhs-post-header">${action('back','返回列表',icon('back',23),'xhs-back')}${action('open-profile',`查看${e.author}主页`,`<span class="xhs-avatar">${photo(e.photo==='quote'?'beach':e.photo)}</span><strong>${e.author}</strong>`,'xhs-post-author')}<button type="button" data-action="toggle-follow" data-author="${e.author}" class="xhs-follow ${followed?'following':''}">${followed?'已关注':'关注'}</button>${action('share','分享帖子',icon('share',25),'xhs-share')}</div><div class="xhs-scroll" id="post-scroll"><div class="xhs-carousel" id="post-carousel">${photo(photos[state.photoIndex]||photos[0])}${action('image-open','放大图片','', 'xhs-photo-open')}<span class="xhs-carousel-count">${state.photoIndex+1} / ${photos.length}</span>${photos.length>1?`${action('photo-prev','上一张图片',icon('back',18),'xhs-carousel-prev')}${action('photo-next','下一张图片',icon('chevron',18),'xhs-carousel-next')}`:''}</div><div class="xhs-dots">${photos.map((_,i)=>action('photo-index',`查看第${i+1}张图片`,'',i===state.photoIndex?'active':'') .replace('data-action="photo-index"',`data-action="photo-index" data-index="${i}"`)).join('')}</div>${id==='target'?targetContent():otherContent(e)}<div class="xhs-local-comments">${(state.comments[id]||[]).map(c=>`<p><b>我：</b>${escapeHTML(c)}</p>`).join('')}</div></div>${postNav(state,id)}<div id="xhs-toast" role="status" hidden></div></section>`;
}
export function overlayMarkup(state){
  if(!state.overlay)return '';
  const id=state.currentPost;
  if(state.overlay==='viewer'){
    const photos=id==='target'?photoOrder:[cards[id].photo==='quote'?'beach':cards[id].photo];
    return `<div class="xhs-overlay xhs-viewer" role="dialog" aria-modal="true" aria-label="查看图片">${action('close-overlay','关闭图片',icon('close',25),'xhs-overlay-close')}${photo(photos[state.photoIndex])}<div class="xhs-viewer-controls">${action('photo-prev','上一张图片',icon('back',25),'') }<span>${state.photoIndex+1} / ${photos.length}</span>${action('photo-next','下一张图片',icon('chevron',25),'')}</div></div>`;
  }
  if(state.overlay==='share')return `<div class="xhs-overlay-backdrop" data-action="close-overlay"></div><div class="xhs-sheet" role="dialog" aria-modal="true" aria-label="分享帖子"><h2>分享这篇笔记</h2><p>${escapeHTML(cards[id].title)}</p>${action('copy-link','复制链接','复制链接','xhs-sheet-action')}${action('close-overlay','关闭','取消','xhs-sheet-cancel')}</div>`;
  if(state.overlay==='comments')return `<div class="xhs-overlay-backdrop" data-action="close-overlay"></div><div class="xhs-sheet" role="dialog" aria-modal="true" aria-label="评论"><h2>评论</h2><div class="xhs-sheet-comments">${(state.comments[id]||[]).map(c=>`<p><b>我：</b>${escapeHTML(c)}</p>`).join('')||'<p>来写下你的第一条评论吧</p>'}</div><form id="xhs-comment-form"><input name="comment" maxlength="200" placeholder="说点什么..." required><button type="submit">发送</button></form>${action('close-overlay','关闭评论','完成','xhs-sheet-cancel')}</div>`;
  if(state.overlay==='composer')return `<div class="xhs-overlay-backdrop" data-action="close-overlay"></div><div class="xhs-sheet" role="dialog" aria-modal="true" aria-label="发布笔记"><h2>写笔记</h2><p>记录此刻的旅行灵感</p><form id="xhs-draft-form"><textarea name="draft" maxlength="500" placeholder="写下你的旅行想法..."></textarea><button type="submit">保存草稿</button></form>${action('close-overlay','关闭','取消','xhs-sheet-cancel')}</div>`;
  return '';
}
export function panelMarkup(state){
  const title=state.nav==='主页'?'首页':state.nav;
  let body='';
  if(state.nav==='购物')body=`<div class="xhs-section-head">旅行好物</div><div class="xhs-product-grid">${[['temple','轻便旅行收纳袋'],['street','舒适步行鞋'],['sunset','便携拍照小包'],['lighthouse','旅行水杯']].map(([id,name])=>`<button type="button" data-action="open-product" data-id="${id}" class="xhs-product">${photo(cards[id].photo)}<b>${name}</b><small>点击查看详情</small></button>`).join('')}</div>`;
  if(state.nav==='消息')body=`<div class="xhs-inbox"><p><span class="xhs-mini-avatar avatar-sea"></span><b>小岛漫游日记</b><small>欢迎来到旅行社区，去看看最新的攻略吧</small></p><p><span class="xhs-mini-avatar avatar-garden"></span><b>旅行小助手</b><small>你收藏的笔记可以在“我”中查看</small></p></div>`;
  if(state.nav==='我')body=`<div class="xhs-profile-head"><span class="xhs-mini-avatar avatar-sea"></span><strong>旅行体验者</strong><small>正在浏览旅行内容</small></div><div class="xhs-section-head">我的收藏</div>${state.saved.size?columns([...state.saved],state):'<div class="xhs-empty"><p>还没有收藏的笔记</p></div>'}<div class="xhs-section-head">我的点赞</div>${state.liked.size?columns([...state.liked],state):'<div class="xhs-empty"><p>还没有点赞的笔记</p></div>'}`;
  if(state.nav==='创作者主页'){
    const author=state.profileAuthor;
    body=`<div class="xhs-profile-head"><span class="xhs-mini-avatar avatar-garden"></span><strong>${escapeHTML(author)}</strong><small>分享旅行和生活</small><button type="button" data-action="toggle-follow" data-author="${escapeHTML(author)}" class="xhs-follow">${state.followed.has(author)?'已关注':'关注'}</button></div><div class="xhs-section-head">TA 的笔记</div>${columns(Object.values(cards).filter(e=>e.author===author).map(e=>e.id),state)}`;
  }
  if(state.nav==='商品详情'){
    const e=cards[state.productId];body=`<div class="xhs-product-detail">${photo(e.photo)}<h2>${escapeHTML(state.productName||'旅行好物')}</h2><p>出行时随手可带的小物件。</p>${action('save-product','收藏商品',icon('bookmark',18)+' 收藏','xhs-inline-action')}</div>`;
  }
  return `<section class="mobile-app"><div class="xhs-status"><span>9:41</span><span class="status-right">●●● ◕ ▰</span></div><header class="xhs-panel-header">${action('panel-back','返回',icon('back',22),'xhs-back')}<strong>${escapeHTML(title)}</strong></header><div class="xhs-scroll" id="feed-scroll">${body}</div>${nav(state)}<div id="xhs-toast" role="status" hidden></div></section>`;
}
export function suggestionsMarkup(text){
  const q=String(text||'').trim();
  const list=q?[q,q+' 攻略',q+' 拍照',q+' 一日游']:['厦门鼓浪屿旅游攻略','鼓浪屿一日游路线','鼓浪屿拍照机位'];
  return `<div class="xhs-suggestions">${list.map(s=>`<button type="button" data-action="suggestion" data-query="${escapeHTML(s)}">${icon('search',17)}<span>${escapeHTML(s)}</span>${icon('chevron',15)}</button>`).join('')}</div>`;
}
export function updatePostPhoto(state){
  const source=cards[state.currentPost].photo;
  const photos=state.currentPost==='target'?photoOrder:[source==='quote'?'beach':source];
  state.photoIndex=Math.max(0,Math.min(photos.length-1,state.photoIndex));
  const stage=document.querySelector('#post-carousel');
  if(stage){stage.querySelector('.xhs-photo').outerHTML=photo(photos[state.photoIndex]);stage.querySelector('.xhs-carousel-count').textContent=`${state.photoIndex+1} / ${photos.length}`;}
  document.querySelectorAll('.xhs-dots button').forEach((d,i)=>d.classList.toggle('active',i===state.photoIndex));
  const viewer=document.querySelector('.xhs-viewer');if(viewer){viewer.querySelector('.xhs-photo').outerHTML=photo(photos[state.photoIndex]);viewer.querySelector('.xhs-viewer-controls span').textContent=`${state.photoIndex+1} / ${photos.length}`;}
}
