{
const $=i=>document.getElementById(i),e=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UN=['大さじ','小さじ','カップ','g','ml','個','本','枚','杯','かけ','束','パック','少々','適量'],NOA=['少々','適量'];
const PICK={
'調味料':'しょうゆ,大さじ,1|みりん,大さじ,1|酒,大さじ,1|砂糖,小さじ,1|塩,少々|こしょう,少々|酢,大さじ,1|みそ,大さじ,1|サラダ油,大さじ,1|ごま油,小さじ,1|オリーブ油,大さじ,1|バター,g,10|マヨネーズ,大さじ,1|ケチャップ,大さじ,1|ソース,大さじ,1|めんつゆ,大さじ,2|顆粒だし,小さじ,1|鶏がらスープの素,小さじ,1|コンソメ,小さじ,1|片栗粉,大さじ,1|小麦粉,大さじ,1|にんにく,かけ,1|しょうが,かけ,1|水,ml,100',
'肉・魚':'鶏もも肉,枚,1|鶏むね肉,枚,1|豚こま肉,g,200|豚バラ肉,g,200|牛こま肉,g,200|合いびき肉,g,200|鶏ひき肉,g,200|ベーコン,枚,2|ウインナー,本,4|鮭,枚,2|さば,枚,2|えび,g,150|ツナ缶,個,1',
'野菜':'玉ねぎ,個,1|にんじん,本,1|じゃがいも,個,2|キャベツ,g,200|長ねぎ,本,1|小ねぎ,本,3|ピーマン,個,2|なす,本,2|トマト,個,1|きゅうり,本,1|大根,g,200|もやし,パック,1|ほうれん草,束,1|ブロッコリー,個,1|しめじ,パック,1|しいたけ,個,3',
'ほか':'卵,個,2|ご飯,杯,2|豆腐,パック,1|牛乳,ml,200|チーズ,g,50|うどん,パック,2|パスタ,g,200|食パン,枚,2|油揚げ,枚,1|白ごま,小さじ,1|のり,枚,1'};
for(const k in PICK)PICK[k]=PICK[k].split('|').map(x=>{const[n,u,a='']=x.split(',');return{n,u,a}});
const DO=['食べやすく切る','塩こしょうをふる','フライパンに油をひいて中火で焼く','裏返して中まで火を通す','調味料を入れて煮からめる','ふたをして弱火で煮る','よく混ぜる','電子レンジで温める','器に盛る'];
const TG=['主菜','副菜','ごはん・めん','汁物','おやつ','お弁当'];
let S={v:'list',id:'',q:'',f:'',sv:0,cat:'調味料',d:null,imp:'',url:'',done:[],unsure:''},R=[],B=[],ready=false,PU={},busy='',msg='',del='',blobUrl='';
const LS={g(k,d){try{return JSON.parse(localStorage.getItem(k))??d}catch{return d}},s(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch{}}};
const keep=()=>LS.s('rcp-draft',{d:S.d,imp:S.imp,url:S.url,unsure:S.unsure,impt:S.impt,imps:S.imps,vsrc:S.vsrc,ans:S.ans});
const num=s=>{s=String(s??'').normalize('NFKC').trim();const m=s.match(/^(?:(\d+)\s*(?:と|\s))?\s*(\d+)\/(\d+)$/);if(m&&+m[3])return(+m[1]||0)+m[2]/m[3];return/^\d+(\.\d+)?$/.test(s)?+s:null};
const show=(x,u)=>{if(u=='g'||u=='ml')return String(x>=10?Math.round(x):Math.round(x*10)/10);const w=Math.floor(x+.04),r=x-w;for(const[v,t]of[[.25,'1/4'],[1/3,'1/3'],[.5,'1/2'],[2/3,'2/3'],[.75,'3/4']])if(Math.abs(r-v)<.04)return w?w+'と'+t:t;return String(Math.abs(r)<.04?w:Math.round(x*10)/10)};
const amt=(i,k=1)=>{if(NOA.includes(i.u))return i.u;const x=num(i.a),a=x==null?i.a:show(x*k,i.u);return!a?'':/さじ|カップ/.test(i.u)?i.u+a:a+(i.u||'')};
const pic=r=>r.img?(PU[r.img]?`<img alt="" src="${PU[r.img]}">`:e((r.t||'？')[0])):e((r.t||'？')[0]);
let tt;const toast=(t,b,f)=>{const x=$('toast');x.textContent=t;if(b){const k=document.createElement('button');k.textContent=b;k.onclick=()=>{x.hidden=true;f()};x.append(k)}x.hidden=false;clearTimeout(tt);tt=setTimeout(()=>x.hidden=true,b?8000:3500)};
const rows=c=>c=='recipes'?R:B;
let idb;const openDB=()=>new Promise((ok,ng)=>{const q=indexedDB.open('uchi-recipe',1);q.onupgradeneeded=()=>['recipes','shop','photos'].forEach(n=>q.result.createObjectStore(n));q.onsuccess=()=>ok(q.result);q.onerror=()=>ng(q.error)});
const tx=(c,m,f)=>new Promise((ok,ng)=>{const t=idb.transaction(c,m),q=f(t.objectStore(c));t.oncomplete=()=>ok(q.result);t.onerror=t.onabort=()=>ng(t.error)});
const all=async c=>{const[k,v]=[await tx(c,'readonly',o=>o.getAllKeys()),await tx(c,'readonly',o=>o.getAll())];return k.map((id,i)=>[id,v[i]])};
async function put(c,id,o){await tx(c,'readwrite',s=>s.put(o,id));const a=rows(c),i=a.findIndex(x=>x.id==id);i<0?a.push({...o,id}):a[i]={...o,id}}
async function rm(c,id){await tx(c,'readwrite',s=>s.delete(id));const a=rows(c),i=a.findIndex(x=>x.id==id);if(i>=0)a.splice(i,1)}
const toBuf=b=>b.arrayBuffer(),setPhoto=async(id,b)=>{const u=await toBuf(b);await tx('photos','readwrite',s=>s.put(u,id));PU[id]=URL.createObjectURL(new Blob([u],{type:'image/jpeg'}))};
const bare=({id,...o})=>o;const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const blank=()=>({t:'',s:2,min:'',tags:[],ing:[],steps:[''],memo:'',src:'',img:'',fav:false});
const V={
list(){const q=S.q.trim(),L=R.filter(r=>(!q||q.split(/\s+/).every(w=>[r.t,r.memo,...(r.tags||[]),...(r.ing||[]).map(i=>i.n)].join(' ').includes(w)))&&(!S.f||(S.f=='fav'?r.fav:S.f=='q'?+r.min&&+r.min<=15:(r.tags||[]).includes(S.f)))).sort((a,b)=>(b.at||0)-(a.at||0));
return`<h1>うちのレシピ帳</h1><input id="q" type="search" aria-label="さがす" placeholder="料理名・材料でさがす" value="${e(S.q)}"><div class="chips side">${[['','すべて'],['fav','お気に入り'],['q','15分以内'],...TG.map(t=>[t,t])].map(([v,t])=>`<button data-a="f" data-v="${v}" class="${S.f==v?'on':''}">${t}</button>`).join('')}</div>${L.map(r=>`<button class="card" data-a="open" data-v="${e(r.id)}"><div class="ph">${pic(r)}</div><div><b>${e(r.t)}</b><span>${[r.min&&e(r.min)+'分',...(r.ing||[]).slice(0,3).map(i=>e(i.n))].filter(Boolean).join('・')}</span></div><i>${r.fav?'♥':''}</i></button>`).join('')||`<p class="note">${R.length?'合うレシピがありません。':'まだレシピがありません。先に「控え・使い方」を読んでから、「追加」で1つ入れてみてください。'}</p>`}`},
show(){const r=R.find(x=>x.id==S.id);if(!r)return'<p>このレシピは見つかりません。</p>';const k=(S.sv||r.s)/(r.s||1);
return`${PU[r.img]?`<img class="hero" alt="${e(r.t)}" src="${PU[r.img]}">`:''}<h1>${e(r.t)}</h1><p class="sub">${[r.min&&e(r.min)+'分',...(r.tags||[]).map(e)].filter(Boolean).join('・')}</p><div class="row"><button data-a="fav">${r.fav?'♥ お気に入り':'♡ お気に入り'}</button><button data-a="edit">直す</button></div>
<div class="sv"><span>何人分？</span><span><button data-a="sv" data-v="-1" aria-label="減らす">−</button><b>${S.sv||r.s}人分</b><button data-a="sv" data-v="1" aria-label="増やす">＋</button></span></div><h2>材料</h2>${(r.ing||[]).map(i=>`<div class="l"><span>${e(i.n)}</span><b>${e(amt(i,k))}</b></div>`).join('')}${k!=1?'<p class="sub">分量は計算した目安です。材料名の中の数字（250g など）は変わりません。味つけと加熱時間は様子を見て調整してください。</p>':''}<p><button class="go" data-a="shop">買い物リストに入れる</button></p>
<h2>作り方</h2>${(r.steps||[]).map((s,i)=>`<button class="st ${S.done.includes(i)?'done':''}" data-a="step" data-v="${i}"><b>${i+1}</b><span>${e(s)}</span></button>`).join('')}${r.memo?`<h2>家族メモ</h2><p class="note">${e(r.memo)}</p>`:''}${/^https:\/\//.test(r.src)?`<p class="sub">元のページ：<a href="${e(r.src)}" target="_blank" rel="noopener">${e(r.src)}</a></p>`:''}
<p><button data-a="del">${del==r.id?'もう一度押すと消えます':'このレシピを消す'}</button></p>`},
add(){return`<h1>レシピを追加</h1><button class="go" data-a="new">タップで選んで入れる</button>${S.d?'<p><button data-a="resume" style="width:100%">書きかけの続きを開く</button></p>':''}
<h2>URLから入れる</h2><p class="sub">レシピサイトのページと、YouTube・TikTok などの動画に対応しています。</p><input id="url" type="url" inputmode="url" aria-label="動画やレシピのURL" placeholder="https://…" value="${e(S.url)}"><p><button class="go" data-a="fromurl" ${busy?'disabled':''}>${busy=='url'?'読み取っています…（10秒ほど）':'URLのレシピを入れる'}</button></p>${msg&&mk=='url'?`<p class="note err" role="alert">${e(msg)}</p>`:''}
${S.vsrc?`<h2>動画をレシピにする</h2><p class="sub" style="overflow-wrap:anywhere">${e(S.vsrc)}</p><ol><li>頼み文をコピーする<p><button data-a="copyask" style="width:100%">頼み文をコピー</button></p></li><li>Gemini に貼り付けて送る${/youtube/.test(S.vsrc)?'':'<br><b>この動画は、保存した動画か画面録画も添付してください（5分まで）</b>'}<p><a class="btn" href="https://gemini.google.com/app" target="_blank" rel="noopener">Gemini を開く</a></p></li><li>答えをまるごとコピーして、ここに貼り付ける<p><textarea id="ans" rows="6" aria-label="Gemini の答え" placeholder="ここに貼り付ける">${e(S.ans||'')}</textarea></p></li></ol>${msg&&mk=='movie'?`<p class="note err" role="alert">${e(msg)}</p>`:''}<p><button class="go" data-a="fromans">レシピにする</button></p><p><button data-a="noans" style="width:100%">この動画をやめる</button></p><details ${S.cp===0?'open':''}><summary>頼み文を見る</summary><textarea rows="8" readonly aria-label="頼み文">${e(askText())}</textarea></details><p class="sub">材料や作り方が説明欄に書いてある動画なら、Gemini を使わずに、説明欄の文章をここに貼り付けても入ります。</p>`:''}<p class="sub">レシピサイトなど、次に挙げるもの以外の URL は、外部の無料サービス（Jina Reader）に送って読み取ります。人に見せられない URL は入れないでください。YouTube・TikTok・Instagram・Facebook・Threads・X・ニコニコ動画・Vimeo のリンクは、このアプリからは送りません。取り込んだ内容は自分と家族で使う範囲にとどめ、サイトや動画の規約で禁止されている場合は使わないでください。</p>
<h2>文字で入れる</h2><p class="sub">思いついたまま打てば、材料と作り方に分けます。レシピの文章を貼り付けても使えます。</p>${msg&&mk=='text'?`<p class="note err" role="alert">${e(msg)}</p>`:''}<label for="impt">料理名</label><input id="impt" placeholder="照り焼きチキン" value="${e(S.impt||'')}"><label for="imp">材料（文章をまるごと貼り付けるときも、ここ）</label><textarea id="imp" rows="7" placeholder="鶏もも肉 1枚&#10;しょうゆ 大2&#10;みりん 大2&#10;塩こしょう">${e(S.imp)}</textarea><label for="imps">作り方</label><textarea id="imps" rows="6" placeholder="鶏肉を一口大に切る&#10;フライパンで焼く&#10;調味料を入れてからめる">${e(S.imps||'')}</textarea><p><button class="go" data-a="fromtext">レシピの形にする</button></p>
<h2>写真やスクショから</h2><p class="sub">iPhone の「写真」で画像を開き、文字を長押しして「コピー」し、「材料」の欄に貼り付けてください。</p>`},
edit(){const d=S.d||(S.d=blank());const has=n=>d.ing.some(i=>i.n==n);
return`<h1>${d.id?'レシピを直す':'新しいレシピ'}</h1>${S.unsure?`<p class="note err">${e(S.unsure)}</p>`:''}<button data-a="photo" style="width:100%">${blobUrl||d.img?'写真を替える':'写真を入れる'}</button>${blobUrl||d.img?`<img class="hero" style="margin-top:10px" alt="選んだ写真" src="${blobUrl||PU[d.img]||''}">`:''}
<label for="t">料理名</label><input id="t" data-k="t" value="${e(d.t)}"><div class="row"><div><label for="s">何人分</label><input id="s" data-k="s" inputmode="numeric" value="${e(d.s)}"></div><div><label for="min">時間（分）</label><input id="min" data-k="min" inputmode="numeric" value="${e(d.min)}"></div></div><div class="chips">${TG.map(t=>`<button data-a="tag" data-v="${t}" class="${d.tags.includes(t)?'on':''}">${t}</button>`).join('')}</div>
<h2>材料をタップで選ぶ</h2><div class="chips side">${Object.keys(PICK).map(c=>`<button data-a="cat" data-v="${c}" class="${S.cat==c?'on':''}">${c}</button>`).join('')}</div><div class="chips">${PICK[S.cat].map((p,i)=>`<button data-a="pick" data-v="${i}" class="${has(p.n)?'on':''}" aria-pressed="${has(p.n)}">${p.n}</button>`).join('')}</div>
<h2>選んだ材料</h2>${d.ing.map((i,x)=>`<div class="in"><div class="row"><input id="n${x}" data-i="${x}" data-k="n" aria-label="材料名" value="${e(i.n)}"><button class="sq" data-a="un" data-v="${x}" aria-label="${e(i.n)}を外す">×</button></div><div class="row">${NOA.includes(i.u)?'':`<button class="sq" data-a="am" data-v="${x},-1" aria-label="減らす">−</button><input class="am" id="a${x}" data-i="${x}" data-k="a" aria-label="量" value="${e(i.a)}"><button class="sq" data-a="am" data-v="${x},1" aria-label="増やす">＋</button>`}<select id="u${x}" data-i="${x}" data-k="u" aria-label="単位">${[...new Set([...UN,i.u||''])].map(u=>`<option ${u==(i.u||'')?'selected':''}>${e(u)}</option>`).join('')}</select></div></div>`).join('')||'<p class="sub">上のボタンを押すと、ここに並びます。</p>'}<p><button data-a="free">＋ ない材料を書く</button></p>
<h2>作り方</h2><div class="chips side">${DO.map(t=>`<button data-a="do" data-v="${t}">${t}</button>`).join('')}</div>${d.steps.map((s,x)=>`<div class="in"><div class="row"><b class="no">${x+1}</b><textarea style="min-height:52px" rows="2" id="p${x}" data-p="${x}" aria-label="手順${x+1}">${e(s)}</textarea><button class="sq" data-a="unp" data-v="${x}" aria-label="手順${x+1}を外す">×</button></div></div>`).join('')}<p><button data-a="addp">＋ 手順を足す</button></p>
<label for="memo">家族メモ</label><textarea id="memo" data-k="memo">${e(d.memo)}</textarea><label for="src">元のページのURL（あれば）</label><input id="src" data-k="src" type="url" value="${e(d.src)}"><p><button class="go" data-a="save" ${busy?'disabled':''}>${busy?'保存しています…':'保存する'}</button></p><p><button data-a="quit" style="width:100%">保存せずにやめる</button></p>`},
shop(){const L=[...B].sort((a,b)=>(a.done-b.done)||(a.at-b.at));return`<h1>買い物リスト</h1><div class="row"><input id="item" aria-label="買う物" placeholder="買う物を足す"><button class="no on" data-a="item">足す</button></div>${L.map(b=>`<button class="st ${b.done?'done':''}" data-a="chk" data-v="${e(b.id)}"><b>${b.done?'✓':''}</b><span>${e(b.t)}</span></button>`).join('')||'<p class="note">レシピの「買い物リストに入れる」を押すと、材料がここに並びます。</p>'}${B.some(b=>b.done)?'<p><button data-a="clr">買った物を片付ける</button></p>':''}`},
set(){return`<h1>控えと使い方</h1><p class="note">記録は、この端末のこのブラウザの中だけにあります。機種変更・アプリの削除・閲覧データの消去で消え、元に戻せません。iPhone の Safari では、しばらく開かないと自動で消えることがあります。ホーム画面に置いて使い、ときどき控えを取ってください。</p><h2>動画をレシピにする</h2><p>動画は、Google の無料の AI「Gemini」に見てもらいます。Gemini に自分の Google アカウントでログインし、「アクティビティの保存」をオンにしておいてください（オフだと YouTube の動画を読めません）。「追加」に動画の URL を入れると、頼み文と手順が出ます。</p><h2>控えを取る</h2><p>レシピ${R.length}件を、写真も入れて1つのファイルにします。家族に送って「控えから戻す」を押してもらえば、同じレシピが入ります。買い物リストは控えに入りません。すでにある同じレシピは、控えの内容に置き換わりません。</p><div class="row"><button data-a="out">控えを取る・送る</button><button data-a="in">控えから戻す</button></div><h2>ホーム画面に置く</h2><p><b>iPhone</b>：Safari でこのページを開き、共有ボタン →「ホーム画面に追加」を押します。<br><b>Android</b>：Chrome のメニュー →「ホーム画面に追加」を押します。</p><p>先にホーム画面へ置いてから、レシピを入れてください。Safari で入れた分は、ホーム画面のアプリには出ません（控えで移せます）。</p><h2>外部に送るもの</h2><p><b>レシピサイトなどの URL</b>（下の動画のサイト以外）：「URLのレシピを入れる」を押すと、URL を Jina Reader に送り、ページの中身を受け取ります。</p><p><b>YouTube・TikTok・Instagram・Facebook・Threads・X・ニコニコ動画・Vimeo のリンク</b>：このアプリからは送りません。Gemini に貼り付けた文や添付した動画は、Google の決まりで扱われ、人が見ることがあります。家族や自分が映った動画や、投稿した人が保存を許していない動画は添付しないでください。</p><p>レシピの記録や写真は送りません。</p><h2>読み取った内容</h2><p>AI やアプリの読み取りでは、手順や注意書き、分量が抜けたり違ったりすることがあります。加熱時間は特に、元の動画やページと見比べてから保存してください。人数を変えても、材料名の中の数字（250g など）は変わりません。</p><h2>載せる内容</h2><p>本やサイトの文章・写真は、家族で使う範囲にとどめてください。取り込んだレシピを、控えのファイルも含めて、家族以外に配ったりネットに載せたりしないでください。</p>`}};
function draw(top){const a=document.activeElement?.id,y=scrollY;const sides=[...document.querySelectorAll('.side')].map(x=>x.scrollLeft);$('m').innerHTML=ready?V[S.v]():'<h1>うちのレシピ帳</h1><p class="sub">読み込んでいます…</p>';if(!top)document.querySelectorAll('.side').forEach((x,i)=>x.scrollLeft=sides[i]||0);
$('nav').innerHTML=[['list','レシピ'],['add','追加'],['shop','買い物'],['set','控え・使い方']].map(([v,t])=>`<button data-a="go" data-v="${v}" class="${S.v==v||(v=='list'&&S.v=='show')||(v=='add'&&S.v=='edit')?'on':''}">${t}</button>`).join('');scrollTo(0,top?0:y);if(a&&!top&&$(a)&&/^(q|item)$/.test(a)){const x=$(a);x.focus();x.setSelectionRange?.(x.value.length,x.value.length)}}
const go=v=>{$('toast').hidden=true;S.v=v;msg='';del='';draw(1)};
const fmtIng=i=>({n:String(i?.n??'').slice(0,60),a:String(i?.a??'').slice(0,12),u:String(i?.u??'').slice(0,10)});
function load(j,src,warn){j.title=j.title||'';if((j.ingredients||[]).length>60||(j.steps||[]).length>40)warn+=' 長いレシピなので、材料60個・手順40個から後ろは入っていません。';const d=blank();d.t=String(j.title||'').slice(0,80);d.s=Math.max(1,parseInt(j.servings)||2);d.min=String(parseInt(j.minutes)||'');d.tags=(j.tags||[]).filter(t=>TG.includes(t));d.ing=(j.ingredients||[]).slice(0,60).map(fmtIng).filter(i=>i.n);d.steps=(j.steps||[]).slice(0,40).map(String);if(!d.steps.length)d.steps=[''];d.memo=String(j.memo||'');d.src=src||'';S.d=d;S.unsure=warn+(j.servings?'':' 人数の記載がなかったので、2人分にしています。');blobUrl='';photoBlob=null;keep();go('edit')}
/* ===== 文章・動画の説明文・ページから、レシピの形に分ける（AI は使わない） ===== */
let mk='';
const Z=s=>String(s??'').replace(/(\d)\s*(?=[½⅓⅔¼¾⅛])/g,'$1と').replace(/[①-⑳]/g,c=>`(${c.charCodeAt(0)-9311}) `).replace(/[\ufe0e]/g,'').normalize('NFKC').replace(/[⁄∕]/g,'/').replace(/[\u200b-\u200f\u2060-\u2064\ufeff\ufe0f]/g,'').replace(/(\d),(?=\d{3}(?!\d))/g,'$1').replace(/([2-9])\s*分の\s*([1-9])/g,'$2/$1').trim();
const KJ={一:1,二:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9,十:10,半:'1/2'};
/* --- 分量 --- */
const NU='(?:\\d+\\s*(?:と|\\s|・|\\+)\\s*\\d+/\\d+|\\d+/\\d+|\\d+(?:\\.\\d+)?|[一二三四五六七八九十半])';
const UU='(?:(?:kg|g|ml|cc|dl|l)(?![a-z])|グラム|キロ|ミリリットル|リットル|個|コ|こ(?![しん])|ケ|ヶ|本|枚|杯|かけら|かけ(?![てるま])|カケ|片(?!栗)|束|袋|パック|缶|丁|玉(?!ねぎ|葱|子)|株|切れ|切(?!り)|尾|匹|合(?!わ|い)|膳|房|節|(?:cm|センチ)(?!\\s*(?:幅|角|長|厚|大|くらい|程度|ほど|の))|つまみ|つかみ|ふり|振り|回し|まわし|人前|食分|食|滴|粒|斤|皿|箱|瓶|ブロック|シート|つ(?!切|割|葉|折))';
const Q=new RegExp(`(大さじ|小さじ|大匙|小匙|おおさじ|こさじ|計量カップ|カップ|[大小](?=\\s*\\d)(?!\\s*\\d+\\s*(?:個|本|枚|玉|株|束|切|匹|尾|房|丁|袋|人|皿|つ|パ|缶)))\\s*(?:約\\s*)?(${NU})(半)?(?:\\s*[~〜\\-]\\s*(${NU}))?(?:\\s*(?:杯|弱|強))?(半)?|(?:約\\s*)?(${NU})(?:\\s*[~〜\\-]\\s*(${NU}))?\\s*(カップ|${UU})(半)?(?:分|弱|強)?|(数(?:滴|枚|本|個|粒)|ひとつまみ|ふたつまみ|ひとつかみ|ひとかけら?|ひとつ|ふたつ|みっつ|ひと回し|ひとまわし|ひと振り|半分|半量|少々|少量|少し|ちょっと|適量|適宜|たっぷり|お?好み(?:で|量|の量)?(?=$|[\\s)、。(\\ue000-\\ue0ff]))`,'i');
const nu=x=>KJ[x]??x.replace(/\s*(?:と|・|\+)\s*|(\d)\s+(?=\d+\/)/g,(m,a)=>a?a+'と':'と');
const UM={グラム:'g',キロ:'kg',cc:'ml',CC:'ml',ミリリットル:'ml',リットル:'L',l:'L',コ:'個',こ:'個',ケ:'個',ヶ:'個',つ:'個',かけら:'かけ',カケ:'かけ',片:'かけ',切:'切れ',センチ:'cm',振り:'ふり',まわし:'回し'};
function amount(t){t=Z(t);let m=t.match(Q),sk=0;while(m&&m.index+sk==0&&KJ[t[0]]&&m[6]){sk=1;m=t.slice(1).match(Q)}if(!m)return null;let a,u,to='';const half=v=>/^\d+$/.test(v)?v+'と1/2':v;
if(m[1]){a=nu(m[2]);if(m[3]||m[5])a=half(a);to=m[4]?nu(m[4]):'';u=m[1].replace(/^(?:大匙|おおさじ|大)$/,'大さじ').replace(/^(?:小匙|こさじ|小)$/,'小さじ').replace('計量','')}
else if(m[6]){a=nu(m[6]);if(m[9])a=half(a);to=m[7]?nu(m[7]):'';u=UM[m[8]]||m[8];if(/^(?:ml|cc)$/i.test(u))u='ml';if(/^g$/i.test(u))u='g';if(/^kg$/i.test(u)){const k=num(a);if(k){a=String(k*1000);u='g'}}}
else{const w=m[10];a='';u=/少|ちょっと|つまみ|振り|数[滴粒]/.test(w)?'少々':'適量';if(/ひとかけ/.test(w)){a='1';u='かけ'}if(/ひとつ$/.test(w)){a='1';u='個'}if(w=='ふたつ'){a='2';u='個'}if(w=='みっつ'){a='3';u='個'}if(w=='半分'){a='1/2';u=''}}
return{a:String(a),u,to,at:m.index+sk,len:m[0].length}}
/* --- 食材のことば（手順の中の材料さがし・量のない材料の見分けに使う） --- */
const FD='鶏(?:もも|むね|胸|ささみ|手羽(?:先|元|中)?|ひき|挽き)?肉?|とり(?:もも|むね)?肉|豚(?:バラ|ばら|ロース|こま(?:切れ)?|小間(?:切れ)?|もも|ひき|挽き)?肉?|牛(?:バラ|こま(?:切れ)?|もも|ひき|すじ|切り落とし)?肉?|合いびき肉|合挽き?肉|ひき肉|挽き肉|ささみ|手羽(?:先|元|中)|ベーコン|ハム|ウインナー|ソーセージ|サーモン|鮭|さけ|サバ|さば|鯖|ぶり|ブリ|まぐろ|マグロ|たら|タラ|いわし|あじ|アジ|えび|エビ|海老|いか|イカ|たこ|タコ|あさり|しじみ|ホタテ|ほたて|ツナ|ちくわ|かまぼこ|はんぺん|カニカマ|豆腐|とうふ|油揚げ|厚揚げ|納豆|卵黄|卵白|溶き卵|卵|たまご|玉子|タマゴ|玉ねぎ|玉葱|たまねぎ|タマネギ|新玉|長ねぎ|長ネギ|長葱|青ねぎ|青ネギ|小ねぎ|小ネギ|万能ねぎ|ねぎ|ネギ|葱|にんじん|人参|ニンジン|じゃがいも|ジャガイモ|じゃが芋|さつまいも|サツマイモ|里芋|長芋|大根|かぶ|ごぼう|れんこん|白菜|キャベツ|レタス|ほうれん草|ほうれんそう|小松菜|水菜|春菊|ニラ|にら|もやし|ブロッコリー|アスパラ|ピーマン|パプリカ|なす|ナス|茄子|トマト|きゅうり|キュウリ|ズッキーニ|かぼちゃ|カボチャ|オクラ|いんげん|インゲン|枝豆|とうもろこし|コーン|きのこ|しめじ|えのき|しいたけ|椎茸|まいたけ|舞茸|エリンギ|マッシュルーム|アボカド|わかめ|ワカメ|ひじき|昆布|海苔|のり|かつお節|鰹節|こんにゃく|しらたき|白滝|春雨|大葉|しそ|青じそ|みょうが|パセリ|バジル|ローリエ|にんにく|ニンニク|しょうが|生姜|ショウガ|唐辛子|鷹の爪|豆板醤|コチュジャン|甜麺醤|オイスターソース|ウスターソース|中濃ソース|とんかつソース|ソース|ケチャップ|マヨネーズ|マヨ|ポン酢|めんつゆ|麺つゆ|白だし|だし汁|出汁|だしの素|だし|鶏(?:ガラ|がら)(?:スープ)?(?:の素)?|コンソメ|中華だし|味覇|ウェイパー|味の素|しょうゆ|しょう油|醤油|みりん|料理酒|白ワイン|赤ワイン|酒|酢|砂糖|塩こしょう|塩コショウ|塩胡椒|塩麹|塩|(?:黒|白|粗挽き|粗びき|あらびき)(?:こしょう|コショウ|胡椒)|こしょう|コショウ|胡椒|味噌|みそ|はちみつ|蜂蜜|サラダ油|ごま油|オリーブオイル|オリーブ油|オイル|油|バター|マーガリン|生クリーム|牛乳|豆乳|ヨーグルト|(?:ピザ用|粉|スライス|クリーム|とろける)?チーズ|小麦粉|薄力粉|強力粉|片栗粉|パン粉|天ぷら粉|米粉|ベーキングパウダー|ドライイースト|ゼラチン|コーンスターチ|カレー粉|カレールー|ルー|(?:すり|いり|炒り|白|黒)?(?:ごま|ゴマ|胡麻)|レモン汁|レモン|ラー油|からし|わさび|山椒|七味|一味|ごはん|ご飯|米|うどん|そば|そうめん|中華麺|焼きそば麺|パスタ|スパゲッティ|マカロニ|食パン|パン|餅|水|お湯|熱湯|氷|肉|魚|バナナ|りんご|いちご|チョコ(?:レート)?|ココア|グラニュー糖|粉糖|あんこ|バニラエッセンス|たれ|タレ|スープ';
const FG=new RegExp(`(?:${FD})`,'g'),FOOD=new RegExp(`(?:${FD})`),ONLY=new RegExp(`^(?:(?:${FD})(?:の素|の葉|の皮|パウダー|チューブ)?[・\\s]?)+$`);
const kin=s=>{let x=Z(s).replace(/\s*〔.*?〕|\(.*?\)|\s/g,'').replace(/[ァ-ヶ]/g,c=>String.fromCharCode(c.charCodeAt(0)-96));for(const[a,b]of[[/醤油|しょう油|正油/g,'しょうゆ'],[/玉葱|玉ねぎ/g,'たまねぎ'],[/玉子|卵/g,'たまご'],[/人参/g,'にんじん'],[/葱/g,'ねぎ'],[/生姜/g,'しょうが'],[/胡椒/g,'こしょう'],[/味噌/g,'みそ'],[/ご飯/g,'ごはん'],[/胡麻/g,'ごま'],[/とり|鶏肉/g,'鶏']])x=x.replace(a,b);return x};
/* --- 行の見分け --- */
const CUT='薄切り|千切り|みじん切り|乱切り|ざく切り|輪切り|角切り|くし形?切り|細切り|小口切り|半月切り|いちょう切り|斜め切り|一口大|すりおろし|おろし';
const FIRE=/強火|中火|弱火|とろ火|\d+\s*[wW]|\d+\s*(?:度|℃)|レンジ|レンチン|フライパン|鍋に|ボウル|オーブン|\d+\s*(?:分|秒|時間)/;
const VEND=/(?:る|す|く|ぐ|む|ぶ|ぬ|つ|う|た|だ|て|で|ます|ません|ください|下さい|完成|できあがり|出来上がり|どうぞ|OK|ok|しょう|ね|よ)[。.!！♪~]*$/,NOTV=/(?:にんにく|こんにゃく|ほうれんそう|はちみつ|ごぼう|なす|ぶどう|らっきょう|あずき|とうふ|がんも|おくら|しょう|ゆず|かつ|おろし|つゆ|みそ|こんぶ|いんげん)$/;
/* 手順らしい文か。量が書いてある行は、はっきり動作があるときだけ手順とみなす */
const stepy=(l,has)=>{const t=Z(l).replace(/[\s。.!！]+$/,'').replace(/\s*(?:お?好みで|なくても(?:可|OK|いい|よい)|あれば(?:で)?)$/i,'');if(!t||NOTV.test(t)||ONLY.test(t))return false;const v=VEND.test(t)||new RegExp(`(?:を|は|に).{0,12}(?:${CUT})$`).test(t);if(has)return v&&/[をにへで]|まで|たら|ながら/.test(t)||/[をへ].*(?:て|で|し|り|め|き)(?:、|$)/.test(t)||/まで/.test(t)&&FIRE.test(t);return v||/[をへ]/.test(t)||FIRE.test(t)&&t.length>5||/まで/.test(t)};
const NUMB=/^(?:step\s*|手順\s*)?(?:[(\[【]\s*(\d{1,2})\s*[)\]】]|(\d{1,2})\s*[.)、:](?!\d)|(\d{1,2})\s+(?=[^\d\s/~]))\s*/i;
const numbered=l=>{const m=l.match(NUMB)||l.match(/^(?:step|手順|ステップ)\s*(\d{1,2})\s*[.:、]?\s*/i);return m?{n:+(m[1]||m[2]||m[3]),r:l.slice(m[0].length)}:null};
const BUL=/^[\s・●○◎◯◉☆★■□◆◇♦△▲▼▽▶*•※✓✔〇➀-➓\-–—]+/;
const mark=l=>{const m=Z(l).match(/^\s*[・•\-*]?\s*(?:[(\[【<]\s*([A-Z])\s*[)\]】>]|([A-D])(?=\s*[^\x00-\x7f]|\s*[:.)])|([●○◎◯◉☆★■□◆◇♦△▲▼▽※]))/);return m?(m[1]||m[2]||m[3]).replace('◯','○'):''};
const clean=n=>Z(n).replace(BUL,'').replace(/^(?:[(\[【<]\s*[A-Z1-9]\s*[)\]】>]|[A-D](?=\s*[^\x00-\x7f]|\s*[:.)]))\s*[)）.:]?\s*/,'').replace(BUL,'').replace(/[\s…‥・:.\-–—、,/=]+$/,'').replace(/^[、,.:/\s]+/,'').trim();
const TOH=/^と(?!うふ|うがらし|うもろこし|ろろ|ろける|んかつ|り|まと|うみょう|びこ)/;
const tidy=n=>clean(n).replace(/\s{2,}/g,' ').replace(TOH,'').replace(/(?:を|は|(?<!しょう)が|(?<!い|も)も)$/,'').trim();
/* 1行から「名前＋量」を全部拾う。返り値：list＝材料、rest＝材料ではなさそうな残り */
function items(line){const P=[];let t=Z(line).replace(/\.{2,}|…+/g,' ').replace(/\s*\([^()]*\)/g,m=>{if(/^\s*\(\s*[〜~]?\s*\)$/.test(m))return'';P.push(m.trim());return String.fromCharCode(0xe000+P.length-1)});const un=s=>s.replace(/[\ue000-\ue0ff]/g,c=>P[c.charCodeAt(0)-0xe000]??'');
const cnt=p=>(p.match(new RegExp(Q.source,'gi'))||[]).length;
if(!amount(t)&&P.some(p=>cnt(p)==1))t=t.replace(/[\ue000-\ue0ff]/g,c=>{const p=P[c.charCodeAt(0)-0xe000];return cnt(p)==1?' '+p.slice(1,-1)+' ':c});
const list=[];let rest=t,left='',mk0='',g=0;const add=(n,q,note)=>{const m=mark(un(n))||'';let x=un(n);const ea=/各\s*$/.test(Z(x));x=tidy(x.replace(/各\s*$/,''));if(!x)return false;
let parts=x.split(ea?/\s*[・、,/&＋+\s]\s*|と(?=[^\s]{2})/:/\s*[・、,/&＋+]\s*/).map(tidy).filter(Boolean);if(!(parts.length>1&&(ea||parts.every(p=>FOOD.test(p)&&p.length<12))))parts=[x];
for(const p of parts){let nm=p.replace(/\s*(?:小|中|大)$/,z=>` (${z.trim()})`);if(note)nm+=(/^\(/.test(note)?'':' ')+note;if(q.to)nm+=` (~${q.to}${NOU(q.u)?'':q.u})`;list.push({n:nm.slice(0,56),a:q.a,u:q.u,m})}return true};
const NOU=u=>u=='少々'||u=='適量';
while(rest&&g++<80){rest=rest.trimStart();const q=amount(rest);if(!q)break;let n=rest.slice(0,q.at),r=rest.slice(q.at+q.len),note='';r=r.replace(/^\s*[〜~](?!\s*\d)/,'').replace(/^\s*(?:強|弱|分|ほど|程度|くらい|ぐらい|前後|位|入り)/,'').replace(/^\s*([\ue000-\ue0ff]+)/,(m,x)=>{note=un(x);return''});
const nn=un(n).trim(),prev=list[list.length-1];
if(prev&&/^(?:と|\+|または|or|~|\/|、|,|=)?$/i.test(nn)&&(nn||!r.trim()||/^\s*[、,\s]/.test(r))){prev.n=(prev.n+` (${/^(?:と|\+)$/.test(nn)?'+':''}${rest.slice(q.at,q.at+q.len).trim()})`+note).slice(0,58);rest=r;continue}
if(!tidy(un(n))){const q2=amount(r);let w=q2?r.slice(0,q2.at):r;const k=w.search(/[、。]/);if(k>0)w=w.slice(0,k);if(add(w.replace(/^\s*の\s*/,''),q,note)){rest=r.slice(w.length);continue}rest=r;continue}
if(prev){const c=nn.match(new RegExp(`^(${CUT}|お好みで|なくても可|あれば|皮付き|皮なし)[\\s、]+(?=\\S)`));if(c){prev.n=(prev.n+` (${c[1]})`).slice(0,58);n=n.trimStart().slice(c[0].length)}}
const toks=n.trim().split(/\s+/);if(list.length&&toks.length>1&&!/^(?:お?茶碗|お?茶わん|丼|どんぶり|お?椀|皿|グラス|コップ|ボウル)$/.test(tidy(un(toks[toks.length-1])))){let i=0;while(i<toks.length-1&&ONLY.test(tidy(un(toks[i]))))list.push({n:tidy(un(toks[i++])),a:'',u:'',m:''});n=toks.slice(i).join(' ')}
add(n,q,note);rest=r}
let R0=un(rest).trim().replace(/^[、,.。\s]+/,'');if(list.length&&R0){const ts=R0.split(/[\s、]+/);if(ts.every(x=>ONLY.test(tidy(x)))){ts.forEach(x=>list.push({n:tidy(x),a:'',u:'',m:''}));R0=''}else if(!/[。!！]/.test(R0)&&R0.split(/[、,\s]+/).every(x=>x.length<14&&!stepy(x)&&FOOD.test(x)&&!/[をには]/.test(x))){R0.split(/[、,\s]+/).filter(Boolean).forEach(x=>list.push(bare1(x)));R0=''}else if(R0.length<=16&&!/[。!！]/.test(R0)){const p=list[list.length-1];p.n=(p.n+` (${R0.replace(/^[(]|[)]$/g,'')})`).slice(0,58);R0=''}}
return{list,rest:R0}}
/* 「卵 2」「玉ねぎ 1/4」のように単位がないとき */
const bare1=(l,g)=>{const t=tidy(l),m=t.match(/^(.*?[^\d\s\/.])\s*(\d+(?:と\d+\/\d+)?|\d+\/\d+|\d+\.\d+)$/);return{n:(m?tidy(m[1]):t).slice(0,56),a:m?m[2]:'',u:'',m:mark(l)||g||''}};
/* --- 見出し --- */
const CL='[\\s】\\]>〉》≫』」)~:/\\-■●◆▼★☆♦*]',SV='\\(?\\s*(?:約\\s*)?[\\d一二三四五六七八九十]+\\s*(?:[~〜\\-]\\s*\\d+\\s*)?(?:(?:人|名)\\s*(?:分|前)?|(?:枚|個|本|杯|皿|食|台|つ|回|膳|合|切れ|cm型|号)\\s*分)\\s*(?:程度|くらい)?\\s*\\)?';
const after=r=>{let p;do{p=r;r=r.replace(new RegExp(`^${CL}+`),'').replace(new RegExp(`^${SV}`),'').replace(/^\([^()]*(?:人|分|分量|目安|型)[^()]*\)/,'').replace(/^(?:作りやすい)?分量/,'')}while(p!=r);return r.trim()};
function head(l){const s=l.replace(/^[\s【\[■□●○◎◆◇♦▼▽▶★☆<〈《≪『「(#*~・▲△✓✔\-]+/,''),deco=s.length<l.length;let m,r;
if(m=s.match(/^(?:材\s*料|ざいりょう|用意するもの|食材|ingredients?)(?![a-z])/i)){r=s.slice(m[0].length);if(/^\s*(?:$|[】\]>〉》≫』」)~:/(\-\d■●◆▼★☆♦])/.test(r)||/^\s+/.test(r)&&!stepy(r,true)||/^[一二三四五六]/.test(r)||/^は/.test(r)&&amount(r)||/^(?:\S{0,6}(?:人分|分量))/.test(r))return{k:'i',r:after(r.replace(/^は[、,]?/,''))}}
if(m=s.match(/^(?:作\s*り\s*方|つくり\s*方|作りかた|つくりかた|作業手順|調理手順|調理方法|レシピの手順|手\s*順|工\s*程|下準備|下ごしらえ|directions?|instructions?|method|how to make)(?![a-z])/i)){r=s.slice(m[0].length);if(/^\s*(?:$|[】\]>〉》≫』」)~:/(\-■●◆▼★☆♦])/.test(r)||/^\s+/.test(r)||/^は[、,\s]?/.test(r)&&r.length>3||/^\s*\d+[.)\s]/.test(r))return{k:'s',r:r.replace(new RegExp(`^(?:は[、,]?|${CL}+)`),'').replace(new RegExp(`^${CL}+`),'').trim(),pre:/^下/.test(m[0])}}
if(m=s.match(/^(?:料理名|レシピ名|タイトル|メニュー名?)\s*[】\]:はー\s]\s*(.*)$/))return{k:'t',r:clean(m[1])};
if(m=s.match(/^(?:コツ|ポイント|point|メモ|memo|注意点?|補足|備考|アレンジ|保存(?:方法|期間|の目安)|裏ワザ|豆知識|ひとこと)(?:・?(?:コツ|ポイント|注意点?))?(?![a-z])/i)){r=s.slice(m[0].length);if(/^\s*(?:$|[】\]>〉》≫』」)~:*★☆♪!])/.test(r)||deco&&/^\s/.test(r)||/^\s*\d*\s*$/.test(r))return{k:'m',r:r.replace(new RegExp(`^(?:${CL}|[♪!])+`),'').trim()}}
if(l.length<30&&!/[。.]$/.test(l)&&/^(?:関連|レビュー|つくれぽ|みんなの(?:レビュー|つくれぽ|感想|投稿)|栄養(?:成分|価|情報|素)|カロリー|エネルギー|おすすめ(?:の)?(?:レシピ|記事|商品|動画)|人気の(?:レシピ|記事|商品|動画)|チャンネル|プロフィール|目次|チャプター|使用(?:している|した)?(?:道具|器具|機材|カメラ|商品|調理器具)|愛用|BGM|音楽|SNS|各種SNS|公式|書籍|お仕事|お問い?合わせ|インスタ|instagram|twitter|tiktok|youtube|blog|ブログ)/i.test(s))return{k:'x',r:''};
if(/^レシピ\s*[】\]>〉》≫』」~]?\s*$/.test(s))return{k:'n',r:''};return null}
const LAB=/^(?:合わせ)?(?:調味料|だれ|ダレ|たれ|タレ|ソース|下味|漬けだれ|トッピング|仕上げ(?:用)?|付け合わせ|具材?|衣|生地|スープ|ドレッシング|あん|飾り|お好みで|その他|水溶き片栗粉|[A-D])$/;
function label(l){const mk1=mark(l),t=clean(l).replace(/^[【\[<〈《(「]+|[】\]>〉》)」]+$/g,'').trim(),wrap=/^[\s■●◆▼★☆♦]*[【\[<〈《]/.test(l);const m=t.match(/^([A-Z])\s*(?:[:.)・]\s*(.*))?$/);if(m)return m[1];const b=t.replace(/の?(?:材料|分量)$/,'').replace(/[:]\s*$/,'');if(LAB.test(b)||wrap&&t.length<16||/の材料$/.test(t)&&t.length<18)return mk1&&/[★☆●○◎◆◇■□♦▲△▼▽※]/.test(mk1)&&LAB.test(b)?mk1:b;return''}
/* --- 下ごしらえ：絵文字・飾り・ハッシュタグを外し、1行につながった説明文を行に分ける --- */
const KW='材\\s*料|用意するもの|作\\s*り\\s*方|つくり方|作りかた|つくりかた|作業手順|調理手順|手\\s*順|下準備|下ごしらえ|ポイント|point|コツ|注意点|メモ';
function pre(src){const tags=[];let t=String(src??'').replace(/\r\n?|[\u2028\u2029\u0085\v\f]/g,'\n').replace(/[￣‾]{2,}/g,'\n----\n').replace(/[ \t]*(?:→|⇒|➡|➔)\ufe0f?[ \t]*(?!\s*\d)/g,'\n').replace(/(^|[。\s、])(?=(?:材料|作り方|つくり方)は[^\n]{4})/g,'$1\n').replace(/\s*\u2061\s*/g,'\n').replace(/(\d)\ufe0f?\u20e3/g,'\n($1) ').replace(/\ufe0e/g,'').replace(/[①-⑳](?!\s*(?:[のをにとでがはへも、。)）]|から|まで))/g,'\n$&').replace(/[❶-❿]/g,c=>`\n(${c.charCodeAt(0)-10101}) `).replace(/[\ufe0f\u200d]/g,'').replace(/[\p{Extended_Pictographic}\u{1f3fb}-\u{1f3ff}\u{1f1e6}-\u{1f1ff}]/gu,c=>'★☆●○◎■□◆◇▲△▼▽▶◀※✓✔♦'.includes(c)?c:' ');
t=Z(t).replace(/(^|[\s。!！?？)])#([^\s#]+)/g,(m,a,b)=>{tags.push(b);return a}).replace(/#([^\s#]+)/g,(m,b)=>{tags.push(b);return' '});
t=t.replace(/(^|\s)([《〈<【][^》〉>】\d\n]{2,20}[》〉>】])(?![をにのとでがは、。])/g,'$1\n$2\n').replace(/[_\-─━―═=~*┈┅ー]{4,}|={3,}/g,'\n----\n').replace(/\.{2,}|・{2,}|…+/g,' ').replace(/\*\*/g,'');
t=t.replace(new RegExp(`[【\\[<〈《≪『~]\\s*(?:${KW})[^】\\]>〉》≫』~\\n]{0,24}[】\\]>〉》≫』~]`,'gi'),'\n$&\n').replace(new RegExp(`[ \\t]+(?=[■□●◆◇♦▼▽▶◎★☆*▲]+\\s*(?:${KW}))`,'gi'),'\n').replace(/(^|[ \t])(?=(?:材料|作り方|つくり方|手順)(?:[ \t:(/]|$))/gm,'$1\n').replace(/((?:材料|作り方|つくり方|手順)\s*[^\n:]{0,8}:)[ \t]*/g,'$1\n');
t=t.replace(/[ \t]+(?=[・●○◎◉★☆◆◇■□♦※✓✔•][^\s・])/g,'\n');
t=t.split('\n').flatMap(l=>{const re=/(^|[\s。、)])(\d{1,2})[.)](?!\d)\s*/g;let m,w=0,c=[];while(m=re.exec(l)){if(!w||+m[2]==w){c.push(m.index+m[1].length);w=+m[2]+1}}if(c.length<2)return[l];const o=[l.slice(0,c[0])];c.forEach((x,i)=>o.push(l.slice(x,c[i+1])));return o.filter(x=>x.trim())}).join('\n');
return{t,tags}}
const ppl=t=>{const m=Z(t).match(/(\d+|[一二三四五六七八九十])\s*(?:[~〜～-]\s*\d+\s*)?(?:人|名)\s*(?:分|前|用|$|[)\s])/);return m?+(KJ[m[1]]??m[1])||null:null};
const mins=t=>{const m=Z(t).match(/(?:調理時間|所要時間|時間|目安)\s*[】\]:はー]?\s*(?:約)?\s*(?:(\d+)\s*時間)?\s*(?:(\d+)\s*分)?/);return m?(+m[1]||0)*60+(+m[2]||0)||null:null};
const PRM=/フォロー|いいね|チャンネル登録|高評価|コメント(?:欄|で|を|も|ください|、)|保存(?:すると|しておくと|して(?:ね|おくと|おいて|見返|後で))|プロフィール|見返|DM(?:で|ください|を)|励みになり|楽天ROOM|楽天ルーム|発売中|クーポン|ハッシュタグ|タグ付け|投稿して(?:い|ま)|アカウントで|@[\w.]{3,}|https?:/i,TIME=/^\(?\d{1,2}:\d{2}(?::\d{2})?\)?[\s\-]/;
/* --- 手順 --- */
function step(o,l,cont){let t=Z(l).replace(/\*\*/g,'');const n=numbered(t);if(n)t=n.r;else t=t.replace(/^[・•\-]\s*/,'');t=t.trim();if(/^[\d.,()]*$/.test(t)||/^step$/i.test(t))return;const p=o.steps.length-1;if(cont&&p>=0&&(o.steps[p]+t).length<560)o.steps[p]+='\n'+t;else if(t.length>1)o.steps.push(t)}
/* 手順の文の中の「しょうゆ大さじ2」なども材料に足す */
const EM=new RegExp(`(?:大さじ|小さじ|大匙|小匙|カップ|[大小](?=\\s*\\d))\\s*${NU}半?|${NU}\\s*(?:g|グラム|ml|cc|個|本|枚|片|かけ|束|袋|パック|缶|丁|玉(?!ねぎ)|株|切れ|合(?!わ|い)|カップ)(?!\\s*(?:分|ずつ|くらいの|に))|少々|適量`,'gi');
function embedded(s){s=Z(s);const out=[];let m,last=0;EM.lastIndex=0;while(m=EM.exec(s)){let n='';const nx=s.slice(EM.lastIndex).match(/^\s*の\s*([^\s、。をとにへで]{1,12})/);if(nx&&FOOD.test(nx[1]))n=nx[1].match(FOOD).input;else{const b=s.slice(last,m.index).replace(/\([^)]*\)\s*$/,'').replace(/[\s]*(?:を|は|が|も|の)?\s*$/,'');const seg=(b.match(/[^\s、。,()をへ]*$/)||[''])[0];let x=null,k;FG.lastIndex=0;while(k=FG.exec(seg))x=k;if(x&&seg.length-x.index-x[0].length<=4){let i=x.index;while(i>0&&/[一-龠ァ-ヶー]/.test(seg[i-1])&&!/[入加残]/.test(seg[i-1]))i--;n=seg.slice(i)}}
const q=amount(m[0]);if(n&&q)out.push({n:tidy(n),a:q.a,u:q.u,m:''});last=EM.lastIndex}return out}
/* ===== 文章から =====
 web:true は動画の説明文やページ（宣伝を落とす）。手で打った文は、分けられなかった所もメモに残して、何も捨てない */
function parseText(src,op={}){const{t,tags}=pre(src),web=!!op.web,o={title:'',servings:null,minutes:mins(t),tags:[],ingredients:[],steps:[],memo:'',more:false};
const L=t.split('\n').map(x=>x.trim());let mode='',grp='',hold='',sawS=false,num0=false,n1=0,stop=false;const lead=[],memo=[];
const push=(g,l)=>{for(const x of g)o.ingredients.push({...x,m:x.m||grp});};
const flush=()=>{if(hold){const h=tidy(hold);if(h&&!label(hold))o.ingredients.push(bare1(hold,grp))}hold=''};
const note=l=>{if(l&&!(web&&PRM.test(l)))memo.push(l)};
const asStep=l=>{const n=numbered(l);if(n){num0=true;step(o,l)}else step(o,l,num0&&o.steps.length>0);if(!web||!o.ingredients.length||mode!='s')for(const x of embedded(l))extra.push(x);else for(const x of embedded(l))extra.push(x)};const extra=[];
const ingLine=l=>{const nb=numbered(l);let s=nb&&!amount(l.slice(0,l.length-nb.r.length)+' ')?nb.r:l;const am=amount(s);if(am&&stepy(s,true)&&!stepy(s.slice(0,am.at),true)&&!/[をに、]/.test(s.slice(0,am.at))&&tidy(s.slice(0,am.at)).length>0&&am.at<24){const k=am.at+am.len,a=s.slice(k);if(/^\s/.test(a)&&!amount(a)){flush();push(items(s.slice(0,k)).list);note(a.trim());return true}}
if(am&&!stepy(s,true)){const r=items(s);if(hold&&r.list.length&&!tidy(s.slice(0,am.at))&&!r.list[0].n)r.list.shift();if(hold&&!r.list.length){o.ingredients.push({n:tidy(hold),a:am.a,u:am.u,m:mark(hold)||grp});hold='';return true}
if(hold&&am.at==0&&r.list.length==1&&/^\(|^(?:くらい|ほど|程度)/.test(r.list[0].n)){o.ingredients.push({n:tidy(hold)+' '+r.list[0].n,a:am.a,u:am.u,m:mark(hold)||grp});hold='';return true}
flush();push(r.list);if(r.rest)(stepy(r.rest)&&!web?asStep:note)(r.rest);return r.list.length>0}
return false};
const onlyAmt=s=>{const q=amount(s);return q&&!tidy(s.slice(0,q.at))&&!tidy(Z(s).slice(q.at+q.len).replace(/^\s*(?:強|弱|ほど|程度|くらい)?\s*(?:\([^)]*\))?/,''))?q:null};
/* 見出しがない所：1文ずつ、材料・手順・そのほかに分ける */
const free=(l,only)=>{if(/^\(?\s*\d+\s*(?:人|名)\s*(?:分|前)?\s*\)?$/.test(l))return;let s=l;const sv=s.match(/[\s、(]*(?:\d+|[一二三四五六七八九十])\s*(?:人|名)\s*(?:分|前)\s*(?:で|の|は)?[)\s、]*/);if(sv){const a=s.slice(0,sv.index).trim(),b=s.slice(sv.index+sv[0].length).trim();if(a&&!amount(a)&&!o.title&&!o.ingredients.length&&a.length<=40){o.title=clean(a.replace(/(?:は|の|を)$/,''));s=b;if(!s)return}else if(!stepy(s,true))s=(a+' '+b).trim()}
if(/^(?:約)?\d+\s*分$/.test(s)){o.minutes??=parseInt(s.replace('約',''));return}
const n=numbered(s);if(n&&!(amount(n.r)&&!stepy(n.r,true))){flush();asStep(s);return}
const oa=onlyAmt(s);if(oa&&hold){o.ingredients.push({n:tidy(hold),a:oa.a,u:oa.u,m:mark(hold)||grp});hold='';return}
for(const sen of s.split(/(?<=[。!！])\s*/)){if(!sen.trim())continue;let cs=sen.split(/[、]|,(?!\d)/).map(x=>x.trim()).filter(Boolean);if(cs.length==1&&/\S\s+\S/.test(sen)&&(sen.match(new RegExp(Q.source,'gi'))||[]).length>1&&stepy(sen,true)){cs=[];for(const w of sen.trim().split(/\s+/))cs.length&&(onlyAmt(w)||/^\(/.test(w))?cs[cs.length-1]+=' '+w:cs.push(w)}
if(!o.title&&!o.ingredients.length&&!o.steps.length&&cs.length==1&&sen==s&&sen.length<=30&&/(?:つ|う|だ|ね|よ|た)$/.test(sen)&&!/[をへ]|まで/.test(sen)&&!FIRE.test(sen)&&!amount(sen)){o.title=clean(sen);continue}
let buf=[];const out=()=>{if(buf.length){flush();asStep(buf.join('、'));buf=[]}};
for(let c of cs){c=c.replace(/^(?:えっと|ええと|えーと|えー|あのー|それから|あとは|あと|次に材料は|材料は|調味料は|作り方は)[、\s]*/,'').trim();if(!c)continue;const q=amount(c),v=stepy(c,!!q);
if(q&&!v&&!buf.length){const w=c.split(/\s+/);if(!o.title&&!o.ingredients.length&&w.length>1&&w[0].length>1&&!mark(c)&&!amount(w[0])&&!FOOD.test(w[0].slice(-3))&&(k=>k.length>1&&tidy(k.slice(0,(amount(k)||{at:0}).at)).length>0)(w.slice(1).join(' '))){o.title=clean(w[0]);c=w.slice(1).join(' ')}if(ingLine(c))continue}
if(q&&!v&&buf.length&&!/[てでしりめきい]$/.test(buf[buf.length-1])&&ingLine(c)){continue}
if(v||buf.length){buf.push(c);if(/(?:る|く|す|む|ぐ|ぶ|う|つ|た|完成)$/.test(c)&&c.length>4)out();continue}
const k=clean(c).replace(/[。.]$/,'');if(!k)continue;const lb=label(c);if(lb&&o.title){flush();grp=lb;continue}
if(!o.title&&!o.ingredients.length&&!o.steps.length&&k.length<=40){o.title=k.replace(/(?:の?(?:作り方|レシピ))$/,'')||k;continue}
if(k.split(/[\s・]+/).every(x=>ONLY.test(x))&&!o.steps.length){flush();k.split(/\s+/).forEach(x=>o.ingredients.push({n:x,a:'',u:'',m:mark(c)||grp}));continue}
if(!o.steps.length&&k.length<20&&o.title){flush();hold=c;continue}if(o.steps.length&&!num0&&!web&&k.length>3&&/[はをにで]/.test(k)){asStep(c);continue}note(k)}out()}};
for(let i=0;i<L.length&&!stop;i++){let l=L[i];if(!l){grp=grp&&mode=='i'&&!L.slice(i+1,i+3).some(x=>/^[・•]/.test(x))?'':grp;continue}
if(l=='----'){flush();if(web&&mode=='s'&&o.steps.length)mode='x';grp='';continue}
if(web&&TIME.test(l))continue;const h=head(l);
if(h){flush();grp='';if(h.k=='i'){if(o.ingredients.length>1&&o.steps.length&&(sawS||web)){o.more=true;break}o.servings??=ppl(l)||ppl(L[i+1]||'');mode='i'}else if(h.k=='s'){mode='s';num0=false;if(!h.pre)sawS=true}else if(h.k=='t'){if(h.r)o.title=h.r;continue}else mode=h.k=='n'?'':h.k;if(!h.r)continue;l=h.r}
if(web&&PRM.test(l)&&!(mode=='i'&&amount(l))&&!/^\(\d/.test(l)&&!(mode=='s'&&(numbered(l)||stepy(l,!!amount(l))&&/焼|煮|炒|揚|蒸|茹|ゆで|混ぜ|切|加熱|分/.test(l)))){if(mode=='s'&&o.steps.length)mode='p';continue}
if(mode=='p'){const n=numbered(l);if(n||stepy(l,!!amount(l))||/分|秒|度|加熱|火|焼|煮|蒸|揚|冷/.test(l)&&l.length>6)mode='s';else continue}
if(mode=='x'){if(!web)note(l);continue}
if(mode=='m'){const n=numbered(l);if(n&&o.steps.length&&n.n==o.steps.length+1){mode='s'}else{note(l);continue}}
if(mode=='s'){if(/^※|^\(?注/.test(l)&&o.steps.length)step(o,l,true);else asStep(l);continue}
if(mode=='i'){if(new RegExp(`^${SV}$`).test(l)){o.servings??=ppl(l);continue}l=l.replace(new RegExp(`^${SV}\\s+(?=\\S)`),m=>{o.servings??=ppl(m);return''});if(/^\([^()]*\)$/.test(l)&&!amount(l))continue;const oa=onlyAmt(l);if(oa&&hold){const x=Z(l).slice(oa.at+oa.len).trim();o.ingredients.push({n:tidy(hold)+(/^\(/.test(x)?' '+x:''),a:oa.a,u:oa.u,m:mark(hold)||grp});hold='';continue}
l=l.replace(/\s*(?:です|になります|でした)[。.]?$/,'');const n=numbered(l),am=amount(l);if(!n&&am&&stepy(l,true)&&/^[^をに、]{1,24}$/.test(l.slice(0,am.at))&&/^\s/.test(l.slice(am.at+am.len))&&ingLine(l))continue;if(n&&n.n==1&&!am&&stepy(n.r)||n&&stepy(n.r,!!amount(n.r))&&(n.n==1||sawS||o.steps.length)||!n&&stepy(l,!!am)&&l.length>12&&o.ingredients.length){flush();if(!/^※/.test(l)&&!(web&&!n)){mode='s';asStep(l)}else note(l);continue}
if(am&&ingLine(l))continue;const lb=label(l);if(lb){flush();grp=lb;continue}flush();if(l.length<30)hold=l;else if(l.split(/[\s、・]+/).every(x=>ONLY.test(clean(x))))l.split(/[\s、・]+/).forEach(x=>o.ingredients.push({n:clean(x),a:'',u:'',m:grp}));else note(l);continue}
if(web){lead.push(l);if(!o.ingredients.length&&!L.slice(i+1).some(x=>head(x)?.k=='i')){const n=numbered(l),am=amount(l);if(n&&stepy(n.r,!!amount(n.r))){asStep(l);num0=true}else if(am&&!stepy(l,true)&&l.length<70)ingLine(l)}else if(o.ingredients.length&&!sawS){const n=numbered(l),am=amount(l);if(n)asStep(l);else if(am&&!stepy(l,true)&&l.length<70)ingLine(l);else if(label(l))grp=label(l);else if(stepy(l,!!am)&&l.length>8)asStep(l)}continue}
if(!o.ingredients.length&&!o.steps.length&&L.slice(i+1).some(x=>['i'].includes(head(x)?.k))&&!amount(l)){if(!o.title&&l.length<=40)o.title=clean(l).replace(/(?:の?(?:作り方|レシピ))$/,'')||clean(l);else note(l);continue}
free(l,L.length)}
flush();
/* 手順の中にだけ出てくる材料を足す（同じ物があれば足さない） */
for(const x of extra){const k=kin(x.n);if(!k||o.ingredients.some(y=>{const z=kin(y.n);return z.includes(k)||k.includes(z)&&z.length>1}))continue;if(!web||o.ingredients.length<2||/さじ|カップ|g|ml/.test(x.u))o.ingredients.push({...x,x:1})}
if(o.steps.length==1&&(o.steps[0].match(/。/g)||[]).length>1)o.steps=o.steps[0].split(/(?<=。)\s*/).map(x=>x.trim()).filter(x=>x.length>1);
/* 印（☆・A など）は、一部の材料にだけ付いているときだけ残す */
const I=o.ingredients,mc=I.filter(x=>x.m).length;const all1=mc==I.length&&new Set(I.map(x=>x.m)).size==1;o.ingredients=I.filter(x=>x.n).map(({n,a,u,m})=>({n:m&&!all1?`${n.slice(0,50)} 〔${m.slice(0,10)}〕`:n,a,u}));
o.servings??=ppl(t);if(web&&!o.title)o.title=guess(lead,tags);if(o.title)o.title=o.title.slice(0,60);
o.memo=memo.join('\n');o.found=web?o.ingredients.length>1||o.ingredients.length+o.steps.length>3:!!(o.title||o.ingredients.length||o.steps.length||o.memo);return o}
/* 動画の説明文から料理名をさがす */
const DULL=/レシピ(?:は|の詳細|詳細|$)|こちら|詳細|PR|フォロー|保存|簡単レシピ|料理|おうち|ごはん$|ご飯$|時短|節約|弁当$|グルメ|cook|food|recipe|tiktok|short|動画|献立|ズボラ|一人暮らし|クラシル|おすすめ|バズ|作り置き|おつまみ$|暮らし|主婦|ママ|飯$|レンジで|簡単$|なる|だわ/i;
const gt=x=>x.replace(/^SNSで\S+?[!！]/,'').replace(/(?:の?(?:レシピ|作り方|材料))+(?:\/作り方)?$/,'').trim();
function guess(lead,tags){for(const l of lead)for(const m of l.matchAll(/[『「【<《]([^』」】>》]{2,34})[』」】>》]/g))if(!DULL.test(m[1])&&!/材料|作り方|ポイント/.test(m[1])&&gt(m[1]).length>1)return gt(m[1]);
for(const l of lead)for(const m of l.matchAll(/[『「【<《]([^』」】>》]{2,34})[』」】>》]/g))if(!/こちら|詳細|PR|フォロー|材料|作り方|ポイント/.test(m[1])&&gt(m[1]).length>1)return gt(m[1]);
const ld=lead.map(l=>clean(l.split(/[。!！♪]/)[0])).filter(x=>x.length>3&&x.length<=30&&!DULL.test(x)&&!/ください|くださ|ました|です|ます|かな|円|コメント/.test(x)&&!/(?:は|が|を|に|で|て|も)$/.test(x)),tk=lead.flatMap(l=>l.split(/[\s。!！♪]+/)).map(clean).find(x=>x.length>4&&x.length<=26&&!DULL.test(x)&&FOOD.test(x)&&new RegExp(`(?:${DISH.source})$`).test(x)),fd=tk||ld.find(x=>FOOD.test(x));if(fd)return gt(fd);const g=tags.find(x=>x.length>2&&x.length<20&&!DULL.test(x)&&FOOD.test(x))||tags.find(x=>x.length>2&&x.length<20&&!DULL.test(x));return g||ld[0]||''}
/* 手で打つ欄（料理名・材料・作り方）から */
function parseHand(tt,a,b){tt=tt.trim();a=a.trim();b=b.trim();let o;if(a&&b){const hasI=pre(a).t.split('\n').some(l=>head(l)?.k=='i');o=parseText((hasI?'':'材料\n')+a+'\n作り方\n'+b)}else if(b){o=parseText('作り方\n'+b);if(!o.steps.length)o=parseText(b)}else o=parseText(a);if(tt){if(o.title&&o.title!=tt&&!a.includes('料理名'))o.memo=(kin(tt).includes(kin(o.title))?'':o.title+'\n')+o.memo;o.title=tt.slice(0,80)}o.memo=o.memo.trim();return o}
/* ===== ページから。レシピサイトが検索エンジン用に置いている材料の表（JSON-LD）を読む。なければ文章として読む ===== */
const txt=h=>{const d=new DOMParser().parseFromString(String(h??''),'text/html');return(d.body.textContent||'').replace(/\s+/g,' ').trim()};
function parsePage(html){const d=new DOMParser().parseFromString(html,'text/html');let r=null;const walk=x=>{if(r||!x||typeof x!='object')return;if(Array.isArray(x))return x.forEach(walk);if([].concat(x['@type']||[]).includes('Recipe')&&x.recipeIngredient){r=x;return}for(const k of['@graph','mainEntity','itemListElement','item'])walk(x[k])};
for(const s of d.querySelectorAll('script[type="application/ld+json"]')){try{walk(JSON.parse(s.textContent))}catch{try{walk(JSON.parse(s.textContent.replace(/[\u0000-\u001f]+/g,' ')))}catch{}}}
if(!r){const mi=[...d.querySelectorAll('[itemprop~="recipeIngredient"],[itemprop~="ingredients"]')].map(x=>x.textContent);if(mi.length>1){const steps=[...d.querySelectorAll('[itemprop~="recipeInstructions"]')];r={name:d.querySelector('[itemprop="name"]')?.textContent||d.querySelector('h1')?.textContent,recipeIngredient:mi,recipeInstructions:steps.flatMap(x=>{const l=[...x.querySelectorAll('li,p')].filter(y=>!y.querySelector('li,p'));return(l.length?l:[x]).map(y=>y.textContent)}),recipeYield:d.querySelector('[itemprop="recipeYield"]')?.textContent||(d.body.textContent.match(/材料[^\n]{0,12}[(（]?\s*\d+\s*人/)||[''])[0],totalTime:d.querySelector('[itemprop="totalTime"]')?.getAttribute('datetime')||d.querySelector('[itemprop="totalTime"]')?.getAttribute('content')}}}
if(!r){d.querySelectorAll('script,style,noscript,nav,header,footer,aside,svg').forEach(x=>x.remove());d.querySelectorAll('p,li,tr,dt,dd,div,h1,h2,h3,h4,br,section').forEach(x=>x.append('\n'));const o=pick((d.querySelector('main,article')||d.body).textContent.replace(/[ \t\u3000]*\n\s*/g,'\n'));const h=d.querySelector('h1');if(h&&Z(h.textContent))o.title=Z(h.textContent).split('\n')[0];o.rough=true;if(o.ingredients.filter(i=>i.a||i.u).length<3)o.found=false;return o}
const iso=x=>{const m=String(x||'').match(/P(?:\d+D)?T(?:(\d+)H)?(?:(\d+)M)?/);return m?(+m[1]||0)*60+(+m[2]||0):0},st=[];const ins=x=>{if(!x)return;if(typeof x=='string'){txt(x.replace(/<br\s*\/?>|<\/(?:p|li)>|\n/gi,'\u2028')).split(/\u2028|\n/).forEach(l=>step({steps:st},l));return}if(Array.isArray(x))return x.forEach(ins);if(x.itemListElement)return ins(x.itemListElement);ins(x.text||x.name)};ins(r.recipeInstructions);
if(st.length==1){const o=parseText('作り方\n'+st[0]);if(o.steps.length>1){st.length=0;st.push(...o.steps)}}
const ing=[].concat(r.recipeIngredient).map(txt).filter(Boolean).flatMap(l=>{const g=items(l);if(!g.list.length)return[{n:tidy(l).slice(0,58),a:'',u:'',m:mark(l)}];if(g.rest){const p=g.list[g.list.length-1];p.n=(p.n+` (${g.rest})`).slice(0,58)}return g.list}).filter(x=>x.n);const mc=ing.filter(x=>x.m).length;
return{found:true,title:Z(txt(r.name)).split(/[|]/)[0].replace(/(?:の?(?:レシピ|作り方))(?:[\/・と](?:作り方|レシピ))?\s*$/,'').trim(),servings:ppl([].concat(r.recipeYield||'').join(' ')+' ')||(/^\d+$/.test(Z([].concat(r.recipeYield||'')[0]))?+Z([].concat(r.recipeYield)[0]):null),minutes:iso(r.totalTime)||iso(r.cookTime)+iso(r.prepTime)||null,tags:[],steps:st,memo:'',ingredients:ing.map(({n,a,u,m})=>({n:m&&mc<ing.length?`${n.slice(0,50)} 〔${m}〕`:n,a,u}))}}
/* ページの文章に「材料」が何か所もあるとき、量のある行がいちばん多い所から読む */
function pick(t){const L=t.split('\n'),c=L.map((l,k)=>l.length<40&&head(Z(l))?.k=='i'?k:-1).filter(k=>k>=0);const near=k=>{let n=0;for(const l of L.slice(k+1,k+60)){if(head(Z(l))?.k=='s')break;if(l.length<60&&amount(l))n++}return n};const b=c.length?c.reduce((a,x)=>near(x)>near(a)?x:a):-1;return parseText(b>=0?L.slice(b).join('\n'):t,{web:true})}
/* 料理名らしい言葉 */
const DISH=/丼|炒め|焼き?$|焼き|煮|揚げ|鍋|サラダ|スープ|カレー|パスタ|ごはん|ご飯|汁|和え|蒸し|チキン|ハンバーグ|グラタン|シチュー|プリン|ケーキ|クッキー|パン|麺|うどん|そば|漬け|巻き|団子|餃子|チャーハン|炒飯|おにぎり|サンド|ピザ|唐揚げ|からあげ|ナムル|マリネ|リゾット|オムライス|豆腐|ポテト|キムチ|コロッケ|天ぷら|フライ|ステーキ|ソテー|タルト|ゼリー|アイス|もち|餅/;
/* ===== 動画のリンク ===== */
const ytid=u=>{const h=u.hostname.replace(/^(?:www|m|music)\./,'');if(h=='youtu.be')return u.pathname.slice(1,12);if(/(?:^|\.)youtube(?:-nocookie)?\.com$/.test(h))return u.searchParams.get('v')||(u.pathname.match(/^\/(?:shorts|live|embed|v)\/([\w-]{11})/)||[])[1]||'';return null};
/* ===== 画面から呼ばれる所 ===== */
const okNew=()=>!S.d||!(S.d.t||S.d.ing?.length)||confirm('書きかけのレシピがあります。消して、新しく始めますか？');
const SAY=j=>`材料${j.ingredients.length}個、手順${j.steps.length}個に分けました。`+(j.title?'':'料理名を入れてください。');
function fromtext(){msg='';mk='text';const[a,b,c]=[S.impt||'',S.imp||'',S.imps||''];if(!b.trim()&&!c.trim()){msg='材料か作り方を入れてください。';return draw()}const link=b.trim().match(/^https?:\/\/\S+$/);if(link&&!c.trim()){S.url=link[0];S.imp='';mk='url';msg='URLは、この欄に移しました。下のボタンを押すと読み取ります。';keep();return draw(1)}
const j=parseHand(a,b,c);if(!okNew())return;const src='';if(j.ingredients.length<=60&&j.steps.length<=40)S.imp=S.imps=S.impt='';load(j,src,SAY(j)+(j.ingredients.length?'':'材料が見つからなかったので、「材料をさがして足す」から入れてください。')+(j.memo?'分けられなかった文は、メモに入れました。':'')+'元の文と、材料・分量・加熱時間を見比べてから保存してください。')}
const jina=async(u,h)=>{const c=new AbortController(),w=setTimeout(()=>c.abort(),45000);try{const x=await fetch('https://r.jina.ai/'+u,{headers:h,signal:c.signal,credentials:'omit'});if(!x.ok)throw{s:x.status};return await x.text()}finally{clearTimeout(w)}},HD={'X-Return-Format':'html','X-Engine':'direct','X-Locale':'ja-JP'};
async function fromurl(){if(busy)return;msg='';mk='url';let u;try{const m=S.url.match(/https?:\/\/[^\s<>"'「」（）]+/);u=new URL(m?m[0]:S.url.trim());if(!/^https?:$/.test(u.protocol)||!u.hostname.includes('.'))throw 0}catch{msg='https:// から始まるURLを貼り付けてください。';return draw()}
const h=u.hostname,y=ytid(u);if(y===''){msg='動画1本のページのURLを貼り付けてください。';return draw()}
if(y||/(?:^|\.)(?:tiktok\.com|instagram\.com|instagr\.am|facebook\.com|fb\.watch|fb\.com|threads\.(?:com|net)|x\.com|twitter\.com|t\.co|nicovideo\.jp|nico\.ms|vimeo\.com)$/.test(h)){S.vsrc=y?'https://www.youtube.com/watch?v='+y:u.href.split('?')[0];S.url=S.ans='';keep();return copyask()}
busy='url';draw();try{let j=null,er;for(const o of[{'X-Return-Format':'html'},HD]){try{const k=parsePage(await jina(u.href,o));if(!j||k.found&&(!j.found||j.rough&&!k.rough))j=k;if(j.found&&!j.rough)break}catch(x){er=x;if([401,403,429,451].includes(x?.s)||x?.name=='AbortError')break}}busy='';if(!j)throw er;
if(!j.found){msg='このページからは、材料を読み取れませんでした。ページの文章をコピーして、下の「文字で入れる」に貼り付けてください。';return draw()}
if(!okNew())return draw();S.url='';load(j,u.href.replace(/^http:/,'https:'),(j.rough?'ページの文章から推測して分けました。抜けや間違いが多いことがあります。':'ページから読み取りました。')+SAY(j)+'手順や注意書きが抜けることがあります。元のページと、材料・分量・加熱時間を見比べてから保存してください。')}
catch(x){busy='';msg=!navigator.onLine?'インターネットにつながっていません。':x?.s==429?'読み取りが混み合っています。1分ほどおいて、もう一度押してください。':x?.s==403||x?.s==451?'このサイトは、読み取りを断っています。ページの文章をコピーして、下の「文字で入れる」に貼り付けてください。':'このページは開けませんでした。ページの文章をコピーして、下の「文字で入れる」に貼り付けてください。';draw()}}
/* ===== 動画：使う人が Gemini のアプリに頼み、答えを貼り付ける。このアプリからは何も送らない ===== */
const isYT=()=>/^https:\/\/www\.youtube\.com\//.test(S.vsrc||'');
const askText=()=>(isYT()?'次の YouTube の動画を見て、レシピに書き起こしてください。\n'+S.vsrc:'添付した動画を見て、レシピに書き起こしてください。')+`

決まり：
・映像、話し声、画面の文字、説明欄を確かめる。
・材料は使う順に全部書く。分量は動画で示されたものだけを書き、示されていなければ「分量不明」と書く。推測しない。
・作り方は1つの動作ごとに分け、短く言い換える。火加減、加熱時間、温度、火の通りの目安は必ず残す。
・動画を見られなかったときや、料理の動画でないときは「読み取れませんでした」とだけ書く。
・前置きやあいさつは書かず、下の形だけで答える。

料理名：
何人分：（示されていなければ 不明）
時間：（示されていなければ 不明）
【材料】
・材料の名前｜分量
【作り方】
1. 
【メモ】
・安全の注意、コツ、はっきりしない所`;
async function copyask(){msg='';mk='movie';try{await navigator.clipboard.writeText(askText());S.cp=1}catch{S.cp=0}draw();$('ans')?.scrollIntoView({block:'center'});toast(S.cp?'頼み文をコピーしました':'コピーできませんでした。下の頼み文を長押しでコピーしてください')}
const str=x=>String(x??'').trim();
function fromGem(r){const ex=[],L=(Array.isArray(r?.ingredients)?r.ingredients:[]).filter(i=>str(i?.name)),G=new Set(L.map(i=>str(i.group))),I=L.map(i=>{const x=Z(str(i.amount)),q=x?amount(x):null,g=str(i.group);let n=str(i.name).slice(0,40),a='',u='';if(q){a=q.a;u=q.u;const o=(x.slice(0,q.at)+x.slice(q.at+q.len)).replace(/^約|[()]/g,'').trim();if(q.to)n+=` (~${q.to}${u})`;if(o.length>14)ex.push(n+'：'+x);else if(o)n+=` (${o})`}else if(x.length>18)ex.push(n+'：'+x);else if(x)n+=` (${x})`;if(g&&G.size>1)n+=` 〔${g.slice(0,8)}〕`;return{n,a,u}});
const no=I.filter((i,k)=>!str(L[k].amount)).map(i=>i.n),un=(r.unclear||[]).map(str).filter(Boolean),st=(r.steps||[]).map(x=>str(x).replace(/^\(?\d{1,2}[.)、]\s*/,'')).filter(Boolean);
return{found:r?.found!==false&&I.length>0,title:str(r.title).slice(0,60),servings:r.servings>0?r.servings:null,minutes:r.minutes>0?r.minutes:null,tags:r.tags||[],ingredients:I,steps:st,memo:[...ex,...(r.notes||[]).map(str).filter(Boolean),...un.map(x=>'要確認：'+x)].join('\n'),more:!!r.others,no,un}}
/* Gemini の答え（決めた形）を読む。形が違えば null */
function readAns(t){const L=t.replace(/\r/g,'').split('\n').map(l=>l.replace(/\*\*|__/g,'').replace(/^\s*#+\s*/,'').trim());const at=w=>L.findIndex(l=>new RegExp(`^[【\\[]?\\s*${w}\\s*[】\\]]?\\s*[:：]?$`).test(l)),i=at('材料'),j=at('作り方');if(i<0||j<i)return null;let m=at('メモ');if(m<j)m=L.length;
const top=w=>{const l=L.slice(0,i).find(l=>new RegExp(`^[・*\\-\\s]*${w}\\s*[:：]`).test(l));return l?l.replace(/^[^:：]*[:：]\s*/,''):''},bl=l=>l.replace(/^[・*•\-–]\s*/,'').trim(),nn=x=>/不明/.test(x)?0:parseInt((Z(x).match(/\d+/)||[0])[0]),un=[];
const mt=top('時間'),hr=Z(mt).match(/(\d+(?:\.\d+)?)\s*時間(半)?/),ti=/不明/.test(mt)?0:hr?Math.round(hr[1]*60+(hr[2]?30:0)+ +(Z(mt).match(/(\d+)\s*分/)||[0,0])[1]):nn(mt);
const I=L.slice(i+1,j).filter(Boolean).map(l=>{const[a,...b]=bl(l).split(/\s*[|｜]\s*/);let n=a,x=b.join(' ');if(!b.length){const z=Z(a),q=amount(z);if(q&&q.at>0){n=z.slice(0,q.at).trim();x=z.slice(q.at)}}if(/分量不明|不明/.test(a+x)){x='';n=n.replace(/\s*[（(]?分量不明[）)]?/,'')}return{name:n,amount:x,group:''}}).filter(x=>x.name&&!/^[（(【]?.{1,12}[】)）]?[:：]$/.test(x.name));
const num1=/^\(?\d{1,2}\s*[.)．、]/,hasN=L.slice(j+1,m).some(l=>num1.test(l)),st=[];for(const l of L.slice(j+1,m)){if(!l||/^\d{1,2}[.)]?$/.test(l))continue;if(!hasN||num1.test(l)||!st.length||/^[・*•\-]/.test(l))st.push(bl(l));else st[st.length-1]+='\n'+l}
return fromGem({found:true,title:top('料理名').replace(/^不明$/,''),servings:nn(top('何人分')),minutes:ti,tags:[],ingredients:I,steps:st,notes:L.slice(m+1).map(bl).filter(Boolean),unclear:un})}
function fromans(){msg='';mk='movie';const t=(S.ans||'').trim();if(!t){msg='Gemini の答えか、動画の説明欄の文章を貼り付けてください。';return draw()}if(t.includes('・材料の名前｜分量')){msg='貼り付けたのは頼み文のほうです。Gemini に送って、返ってきた答えを貼り付けてください。';return draw()}
const g=readAns(t);if(!g&&/読み取れませんでした/.test(t)&&t.length<200){msg='Gemini が動画を読み取れなかったようです。動画の説明欄の文章をコピーして、ここに貼り付けてください。';return draw()}
const j=g?.found?g:parseText(t,{web:true});if(!j.found){msg='材料を見つけられませんでした。答えを最初から最後までコピーできているか、確かめてください。';return draw()}if(!j.title){const l=t.split('\n')[0].replace(/[#＃]\S+/g,'').trim();if(l.length<=20&&!amount(Z(l))&&!head(Z(l)))j.title=l}if(!okNew())return;const src=S.vsrc||'';if(j.ingredients.length<=60&&j.steps.length<=40)S.ans='';S.vsrc='';
load(j,src,SAY(j)+(j.no?.length?`分量がわからなかった材料：${j.no.slice(0,8).join('、')}。`:'')+(j.steps.length?'':'作り方は見つかりませんでした。動画を見て足してください。')+(g?'AI は聞き違いや見落としをします。':'手順や注意書きが抜けることがあります。')+'動画と、材料・分量・加熱時間を見比べてから保存してください。')}
function noans(){S.vsrc=S.ans='';keep();draw()}
let photoBlob=null;const shrink=(f,w)=>new Promise((ok,ng)=>{const i=new Image(),u=URL.createObjectURL(f);i.onload=()=>{const k=Math.min(1,w/Math.max(i.width,i.height)),c=document.createElement('canvas');c.width=i.width*k;c.height=i.height*k;c.getContext('2d').drawImage(i,0,0,c.width,c.height);URL.revokeObjectURL(u);c.toBlob(b=>b?ok(b):ng(Error('x')),'image/jpeg',.85)};i.onerror=()=>ng(Error('x'));i.src=u});
const A={
go:v=>{go(v)},f:v=>{S.f=v;draw()},open:v=>{S.id=v;S.sv=0;S.done=[];go('show')},sv:v=>{const r=R.find(x=>x.id==S.id);S.sv=Math.min(30,Math.max(1,(S.sv||+r.s)+ +v));draw()},step:v=>{v=+v;S.done=S.done.includes(v)?S.done.filter(x=>x!=v):[...S.done,v];draw()},
async fav(){const r=R.find(x=>x.id==S.id);await put('recipes',r.id,{...bare(r),fav:!r.fav});draw()},
edit(){if(!okNew())return;S.d={...blank(),...structuredClone(R.find(x=>x.id==S.id))};S.unsure='';blobUrl='';photoBlob=null;go('edit')},
async shop(){const r=R.find(x=>x.id==S.id),k=(S.sv||r.s)/(r.s||1);let n=0;for(const i of r.ing){if(i.n=='水')continue;await put('shop',uid(),{t:(i.n+' '+amt(i,k)).trim(),done:false,at:Date.now()+n++})}toast(n+'品を入れました','見る',()=>go('shop'))},
async del(){const r=R.find(x=>x.id==S.id);if(del!=r.id){del=r.id;return draw()}const o=bare(r);await rm('recipes',r.id);go('list');toast('「'+r.t+'」を消しました','元に戻す',async()=>{await put('recipes',r.id,o);draw()})},
new(){if(!okNew())return;S.d=blank();S.unsure='';blobUrl='';photoBlob=null;go('edit')},resume(){go('edit')},fromtext,fromurl,copyask,fromans,noans,photo(){$('photo').click()},
tag(v){const t=S.d.tags;S.d.tags=t.includes(v)?t.filter(x=>x!=v):[...t,v];draw()},cat(v){S.cat=v;draw()},pick(v){const p=PICK[S.cat][v],i=S.d.ing.findIndex(x=>x.n==p.n);i<0?S.d.ing.push({...p}):S.d.ing.splice(i,1);draw()},un(v){S.d.ing.splice(v,1);draw()},
am(v){const[x,s]=v.split(',').map(Number),i=S.d.ing[x],st=/^(g|ml)$/.test(i.u)?10:.5,c=num(i.a)??0;i.a=show(Math.max(st,c+s*st),i.u);draw()},free(){S.d.ing.push({n:'',a:'1',u:'個'});draw();$('n'+(S.d.ing.length-1)).focus()},
do(v){const p=S.d.steps;p.length&&!p[p.length-1].trim()?p[p.length-1]=v:p.push(v);draw()},addp(){S.d.steps.push('');draw();$('p'+(S.d.steps.length-1)).focus()},unp(v){S.d.steps.splice(v,1);draw()},
quit(){const o=S.d;S.d=null;S.unsure='';keep();go(o?.id?'show':'list');toast('保存せずにやめました','続きに戻る',()=>{S.d=o;go('edit')})},
async save(){const d=S.d;if(!d.t.trim())return toast('料理名を入れてください');busy='save';draw();if(photoBlob){try{const p=uid();await setPhoto(p,photoBlob);d.img=p}catch{toast('写真は保存できませんでした。レシピだけ保存します')}}
const id=d.id||uid(),o={...bare(d),t:d.t.trim(),s:Math.max(1,parseInt(String(d.s).normalize('NFKC'))||2),min:String(parseInt(String(d.min).normalize('NFKC'))||''),ing:d.ing.filter(i=>i.n.trim()),steps:d.steps.filter(s=>s.trim()),at:d.at||Date.now()};try{await put('recipes',id,o)}finally{busy=''}S.d=null;S.unsure='';photoBlob=null;blobUrl='';keep();S.id=id;S.sv=0;S.done=[];go('show');toast('保存しました')},
async item(){const v=$('item').value.trim();if(!v)return;$('item').value='';await put('shop',uid(),{t:v.slice(0,80),done:false,at:Date.now()});draw();$('item').focus()},async chk(v){const b=B.find(x=>x.id==v);await put('shop',v,{...bare(b),done:!b.done});draw()},async clr(){for(const b of B.filter(b=>b.done))await rm('shop',b.id);draw()},
async out(){const ph={};for(const r of R)if(r.img){const b=await tx('photos','readonly',o=>o.get(r.img));if(b){let t='';const u=new Uint8Array(b);for(let i=0;i<u.length;i+=32768)t+=String.fromCharCode(...u.subarray(i,i+32768));ph[r.img]=btoa(t)}}
const f=new File([JSON.stringify({app:'recipe',v:2,recipes:R,photos:ph})],'recipe-backup.json',{type:'application/json'});if(/iPhone|iPad|Android/.test(navigator.userAgent)&&navigator.canShare?.({files:[f]})){try{await navigator.share({files:[f]});return}catch(x){if(x.name=='AbortError')return}}
const a=document.createElement('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);toast('控えを保存しました')},in(){$('restore').click()}};
document.addEventListener('click',async v=>{const b=v.target.closest('[data-a]');if(!b)return;if(b.dataset.a!='del')del='';try{await A[b.dataset.a](b.dataset.v)}catch(x){console.error(x);busy='';draw();toast('うまくいきませんでした。通信と端末の空き容量を確かめて、もう一度押してください')}if(S.v=='edit')keep()});
document.addEventListener('input',v=>{const t=v.target,d=S.d;if(t.id=='q'){S.q=t.value;if(!v.isComposing)draw()}else if(t.id=='imp'){S.imp=t.value;keep()}else if(t.id=='url'||t.id=='impt'||t.id=='imps'||t.id=='ans'){S[t.id]=t.value;keep()}else if(d&&S.v=='edit'){if(t.dataset.p)d.steps[t.dataset.p]=t.value;else if(t.dataset.i){d.ing[t.dataset.i][t.dataset.k]=t.value;if(t.dataset.k=='u')draw()}else if(t.dataset.k)d[t.dataset.k]=t.value;keep()}});
document.addEventListener('compositionend',v=>{if(v.target.id=='q'){S.q=v.target.value;draw()}});
document.addEventListener('keydown',v=>{if(v.key=='Enter'&&!v.isComposing&&v.target.id=='item')A.item()});
$('photo').onchange=async v=>{const f=v.target.files[0];v.target.value='';if(!f)return;try{photoBlob=await shrink(f,1200);blobUrl=URL.createObjectURL(photoBlob);draw()}catch{toast('この写真は開けませんでした')}};
$('restore').onchange=async v=>{const f=v.target.files[0];v.target.value='';if(!f)return;try{const n=await restore(JSON.parse(await f.text()));draw();toast(n?n+'件を戻しました':'新しく戻すレシピはありませんでした')}catch{toast('この控えは読めませんでした')}};
async function restore(j){if(j?.app!='recipe'||!Array.isArray(j.recipes))throw 0;let n=0;for(const r of j.recipes){if(!r?.id||!r.t||R.some(x=>x.id==r.id))continue;const o={...blank(),t:String(r.t),s:+r.s||2,min:String(r.min??''),tags:(r.tags||[]).map(String),ing:(r.ing||[]).map(fmtIng),steps:(r.steps||[]).map(String),memo:String(r.memo||''),src:String(r.src||''),fav:!!r.fav,at:+r.at||Date.now()};const b=j.photos?.[r.img];if(b){const p=uid();try{await setPhoto(p,new Blob([Uint8Array.from(atob(b),c=>c.charCodeAt(0))]));o.img=p}catch{}}await put('recipes',String(r.id),o);n++}return n}
(async()=>{const k=LS.g('rcp-draft',{});S={...S,d:k.d||null,imp:k.imp||'',url:k.url||'',unsure:k.unsure||'',impt:k.impt||'',imps:k.imps||'',vsrc:k.vsrc||'',ans:k.ans||''};draw(1);
try{idb=await openDB();R=(await all('recipes')).map(([id,o])=>({...o,id}));B=(await all('shop')).map(([id,o])=>({...o,id}));for(const[id,b]of await all('photos'))PU[id]=URL.createObjectURL(new Blob([b],{type:'image/jpeg'}));ready=true;draw()}catch(x){console.error(x);$('m').innerHTML='<h1>うちのレシピ帳</h1><p class="note err">この端末に記録を置けませんでした。プライベートブラウズを切って、開き直してください。</p>'}
navigator.storage?.persist?.().catch(()=>{});if('serviceWorker'in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{})})();
}
