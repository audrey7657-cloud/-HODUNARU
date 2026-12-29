'use strict';
const $=s=>document.querySelector(s),root=$('#screen'),paper=$('#paper'),KEY='film28.v1',flow=[],labels={},chapterNames=['그날 아침','사라진 47초','서로 다른 기억','사진 바깥','둘만의 약속','세 사람의 여름','카메라를 내리면','아이스크림 두 개','우리 반 영화제'];
let s,ac,muted=false,actions=[],ticker,historyMode=false,saveOK=true;
function read(){try{return JSON.parse(localStorage.getItem(KEY))}catch{return null}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch{saveOK=false}}
function sound(type='tap'){
 if(muted)return;try{ac??=new AudioContext();ac.resume();let t=ac.currentTime;
 if(type==='shot'||type==='page'){let buf=ac.createBuffer(1,10000,ac.sampleRate),d=buf.getChannelData(0);for(let j=0;j<d.length;j++)d[j]=(Math.random()-.5)*Math.exp(-(j%4500)/600)*.36;let n=ac.createBufferSource();n.buffer=buf;n.connect(ac.destination);n.start();return}
 let o=ac.createOscillator(),g=ac.createGain();o.frequency.value=type==='ok'?840:type==='low'?170:540;o.frequency.exponentialRampToValueAtTime(type==='ok'?1120:240,t+.08);g.gain.value=.045;g.gain.exponentialRampToValueAtTime(.0001,t+.15);o.connect(g).connect(ac.destination);o.start();o.stop(t+.16)}catch{}
}
function btn(label,fn,c='',attr=''){return '<button class="'+c+'" data-f="'+(actions.push(fn)-1)+'" '+attr+'>'+label+'</button>'}
document.addEventListener('click',e=>{if(rolling)return;if(e.target.closest('.story .photo')&&document.querySelectorAll('.line button').length===1){$('.line button').click();return}let el=e.target.closest('[data-f]');if(el){sound();actions[el.dataset.f]?.()}})
function esc(t){return String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;')}
const masters=[[0],[1,3],[2],[5,6],[9,10,12,17],[19,20,24,26],[27,28,29,33],[11,13,14,15],[22,23,25,50],[30,31,34,35],[4,7,8,18],[40,42,43,44]]
const photos=new Map()
masters.forEach((list,id)=>list.forEach((n,j)=>photos.set(n,[id,j,id===3||list.length===1?1:2,id===1||list.length===1?1:2])))
// A scene points at a still in one of the illustrated sequences. Each branch has its own exposure.
const performances={
 3:v=>100+(v.mood??0),6:104,7:105,13:107,
 20:108,22:109,26:106,28:v=>v.listen?114:115,30:110,33:190,
 37:116,38:117,39:118,41:v=>119+(v.care||1),42:119,43:123,
 44:v=>v.privacy==='teacher'?125:124,46:126,47:189,48:179,50:127,
 51:128,52:129,53:v=>v.warn?130:131,55:132,57:133,58:46,
 63:134,64:135,65:111,66:136,67:137,70:138,71:139,73:140,74:141,
 75:142,76:v=>v.mood===1?144:143,77:145,78:146,79:148,
 82:v=>156+(v.end??0),83:149,84:150,86:151,87:152,88:147,89:153,93:154,96:155
}
function exposure(i,n,v){
 const take=performances[i]
 return typeof take==='function'?take(v):take??n
}
for(let sheet=0;sheet<28;sheet++)for(let slot=0;slot<4;slot++){
 photos.set(100+sheet*4+slot,['c'+sheet,slot,2,2])
}
for(let slot=0;slot<4;slot++)photos.set(46+slot,['c'+(28+slot),0,1,1])
for(const sheet of [33,34]) for(let j=0;j<4;j++) photos.set(100+4*sheet+j,['c'+sheet,j,2,2])
photos.set(45,['group',0,1,1])
photos.set(16,photos.get(188))
photos.set(32,photos.get(189))
function source(id){
 if(id==='group')return 'inkgroup.webp'
 return typeof id==='string'?'inkc'+id.slice(1)+'.webp':'inkh'+id+'.webp'
}
const warming=new Map()
function prepare(n){
 const url=source(photos.get(n)[0])
 if(!warming.has(url)){
  let im=new Image()
  im.src=url
  let promise=im.decode().then(()=>true).catch(()=>{warming.delete(url);return false})
  warming.set(url,promise)
  if(warming.size>7)warming.delete(warming.keys().next().value)
 }
 return warming.get(url)
}
const upcoming={1:[2,164],12:[28,168],14:[45,204],21:[30,11,199,236,46,47],24:[12,172],25:[208],27:[13,14,15,112],31:[46,47,48,49,196],32:[48,49,190,198],34:[209],35:[43],45:[5,45,48,14,200],49:[176],56:[210],59:[46,47,180,184],68:[175],80:[5,45,202],81:[25,203],85:[45,42],92:[160],94:[211],95:[44,192,232]}
function anticipate(){
 const i=s.i
 const v=s.v
 const list=[...(upcoming[i]||[])]
 if(i===43)list.push(124,125)
 if(i===40)list.push(120,121,122)
 if(i===80)list.push(156)
 if(i===62)list.push(187)
 const next=flow[i+1]
 if(next?.fn)list.push(...(upcoming[i+1]||[]).slice(0,2))
 else if(next)list.push(exposure(i+1,typeof next.n==='function'?next.n(v):next.n,v))
 for(const n of new Set(list))if(photos.has(n))prepare(n)
}
let rolling=false
const delay=ms=>new Promise(done=>setTimeout(done,ms))
async function motion(frames,callback,caption='',speed=470){
 if(rolling)return
 rolling=true;root.inert=true
 const token=s.i
 const host=$('.board')||$('.strip')||$('.sheet')||$('.work')||$('.story .photo')
 const prior=$('.tip')?.textContent
 let overlay
 const waiting=setTimeout(()=>{if($('.tip'))$('.tip').textContent='그림을 불러오고 있어.'},500)
 try{
  const loaded=await Promise.race([Promise.all(frames.map(prepare)),delay(8000)])
  if(!loaded||!loaded.every(Boolean)||token!==s.i)return
  clearTimeout(waiting)
  overlay=document.createElement('div')
  overlay.className='insert'+(host.matches('.board')?'':' framed')
  overlay.setAttribute('aria-hidden','true')
  host.append(overlay)
  if(caption&&$('.tip'))$('.tip').textContent=caption
  for(const n of frames){
   if(token!==s.i)break
   overlay.innerHTML='<div class="stillbox">'+img(n)+'</div>'
   await delay(speed)
  }
 }finally{
  clearTimeout(waiting);overlay?.remove()
  rolling=false;root.inert=false
  if($('.tip')&&prior!=null)$('.tip').textContent=prior
  if(token===s.i)callback()
 }
}
function taskArt(n,label=''){return '<figure class="fieldArt" aria-label="'+label+'">'+img(n)+'</figure>'}

function story(n,a){
 let label=a.includes('　·　')?a.split('　·　'):[];
 let caption=label.length?a:(['다온','윤하','서우','건우','선생님','엄마','강사님','우리 반','다른 반 선생님'].includes(a)?chapterNames[flow[s.i].ch]:a)
 let shape=[1,3].includes(n)?'half':[5,6].includes(n)?'cine':''
 let cap=n>=45&&n<=49?1500:shape==='cine'?1520:photos.has(n)?940:640
 return '<div class="story"><div class="caption">'+caption+'</div><div class="photo '+shape+'" style="--cap:'+cap+'px">'+img(n)+'</div></div>'
}
function img(n,k='',style=''){
 if(photos.has(n)){
  let [id,j,u,v]=photos.get(n),x=j%u,y=Math.floor(j/u)
  return '<i aria-hidden="true" class="art '+k+' hd'+id+'" style="background-image:url('+source(id)+');background-size:'+u*101+'% '+v*101+'%;background-position:'+((x*101+.5)/(u*101-100)*100)+'% '+((y*101+.5)/(v*101-100)*100)+'%;'+style+'"></i>'
 }
 throw Error('Missing art '+n)
}
function bg(n){return '<div class="pan"><div class="clip">'+img(n)+'</div></div><div class="veil"></div>'}
function reset(){clearInterval(ticker);actions=[];paper.close();root.scrollTop=0}
function pop(html){paper.innerHTML=html;paper.showModal();paper.scrollTop=0}
function close(){paper.close()}
function nav(){return '<nav><small>'+chapterNames[flow[s.i].ch]+'　'+(s.i-flow.findIndex(f=>f.ch===flow[s.i].ch)+1)+' / '+flow.filter(f=>f.ch===flow[s.i].ch).length+'</small>'+btn('수첩',notebook)+btn('도움',hint)+btn('메뉴',menu)+'</nav>'}
function home(){reset();prepare(0);prepare(1);s=read()||s;root.innerHTML=bg(0)+'<div class="front"><p class="gold">사진에 없는 아이</p><h1>우리 반은<br>스물여덟 명</h1><div class="menu">'+(s?btn('이어하기',render):'')+btn('새 이야기',()=>s?pop('<h3>이 기기의 이전 이야기를 지우고 시작할까?</h3>'+btn('이전 기록 남기기',close)+btn('새로 시작',start)):start())+btn('수업 안내',guide)+'</div></div>'}
function start(){s={i:0,begin:Date.now(),v:{},t:{},notes:[],answers:{},wrong:{},help:{},log:[],visited:[]};render()}
function step(k){s.i=k==null?s.i+1:labels[k];s.t={};render()}
function note(t){if(!s.notes.includes(t))s.notes.push(t);save()}
function win(t){if(t)note(t);sound('ok');step()}
function tip(t){$('.tip').textContent=t;save()}
function miss(t){s.wrong[s.i]=(s.wrong[s.i]||0)+1;sound('low');tip(t)}
function menu(){pop('<h2>필름 보관함</h2>'+(saveOK?'이 기기에 자동 저장 중':'저장 공간이 없어 창을 닫으면 기록이 사라질 수 있어.')+'<p>'+btn('돌아가기',close)+btn(muted?'소리 켜기':'소리 끄기',()=>{muted=!muted;menu()})+btn('5분 쉬기',rest)+btn('수업 안내',guide)+btn('기록 내려받기',download)+btn('첫 화면',home)+'</p>')}
function rest(){let end=Date.now()+300000;pop('<h2>눈을 쉬어 주자</h2><p>화면에서 눈을 떼고 어깨를 가볍게 풀어 봐.</p><h2 id="clock">5:00</h2>'+btn('계속하기',close));let i=setInterval(()=>{if(!paper.open||!$('#clock'))return clearInterval(i);let n=Math.ceil((end-Date.now())/1000);$('#clock').textContent=n<=0?'다시 시작해도 좋아.':Math.floor(n/60)+':'+String(n%60).padStart(2,'0');if(n<=0){clearInterval(i);sound('ok')}},500)}
function guide(){pop('<h2>우리 반은 스물여덟 명</h2>초등 3·4학년 생존수영 참관 활동 · 종이 한 장과 연필을 준비해 주세요. 소리를 꺼도 진행할 수 있습니다.<p>수영장에 있었던 일을 떠올리는 이야기입니다. 친구는 무사합니다. 불편하면 멈추고 선생님에게 알려 주세요.</p><p>장면은 직접 넘깁니다. 그림과 버튼을 누르고, 막히면 도움을 열어 보세요. 종이는 네 칸으로 접어 활동 장면마다 한 칸씩 사용합니다. 글 대신 그림이나 말로도 답할 수 있어요.</p><p><a href="class.html" target="_blank" rel="noopener">학생 취재 수첩과 교사용 진행안 인쇄 ↗</a></p><h3>100분 운영 예시</h3>아침과 촬영 12분 · 편집실 13분 · 친구들 취재 13분 · 연속 사진 10분 · 휴식 5분 · 서우와 세 시점 15분 · 47초와 신고 15분 · 편지와 영화제 10분 · 낯선 물가에 적용 7분.<p>수첩으로 지난 대사를 확인하고 메뉴에서 기록을 내려받을 수 있습니다. 개인 정보는 쓰지 마세요. 실제 학생의 소요 시간과 기능 숙달은 별도 확인이 필요합니다. 이 게임은 강사의 지도 아래 하는 수중 실습을 대신하지 않습니다.</p><p>실제 위험은 기다리지 말고 안전한 곳에서 어른과 안전요원에게 크게 알리고 즉시 119에 신고합니다. 직접 들어가거나 물건을 따라가지 않습니다.</p><a target="_blank" rel="noopener" href="https://www.safetv.go.kr/base/video/view?idx=2848&menuLevel=2&menuNo=3">행정안전부 안전한TV · 물놀이 안전 행동요령 ↗</a><br><a target="_blank" rel="noopener" href="https://www.mois.go.kr/chd/sub/a06/rescue/screen.do">어린이 119 신고 요령 ↗</a><p>'+btn('닫기',close)+'</p>')}
function download(){let a=document.createElement('a');a.href=URL.createObjectURL(new Blob([JSON.stringify({...s,until:Date.now(),chapter:chapterNames[flow[s.i].ch]},null,2)],{type:'application/json'}));a.download='summer28-record.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),2000)}
function notebook(){pop(btn('닫기',close)+'<h2>지금까지 알아낸 것</h2>'+s.notes.map(t=>'<p>· '+esc(t)+'</p>').join('')+'<h3>다시 읽기</h3>'+s.log.slice().reverse().map(t=>'<p>'+esc(t)+'</p>').join('')+btn('닫기',close))}
function hint(){let f=flow[s.i];s.help[s.i]=(s.help[s.i]||0)+1;save();pop('<h3>잠깐 생각해 볼까?</h3><p>'+(f.h||'대사를 읽고 아래에서 다음 행동을 골라 봐. 수첩에서 앞 이야기를 다시 볼 수 있어.')+'</p>'+btn('돌아가기',close))}
let ch=0;
function mark(k,c=ch){ch=c;labels[k]=flow.length}
function say(n,a,t,opts){flow.push({ch,n,a,t,opts})}
function task(h,fn){flow.push({ch,h,fn})}
function render(){reset();let f=flow[s.i];anticipate();if(!s.visited.includes(s.i))s.visited.push(s.i);save();if(f.fn){f.fn(s.t,s.v);save();return}
 let t=typeof f.t==='function'?f.t(s.v):f.t,n=typeof f.n==='function'?f.n(s.v):f.n;
 if(s.log.at(-1)!==f.a+'　'+t)s.log.push(f.a+'　'+t);save();
 let ops=typeof f.opts==='function'?f.opts(s.v):f.opts;
 root.innerHTML=nav()+story(exposure(s.i,n,s.v),f.a)+'<section class="line"><div class="speaker">'+(f.a.endsWith('　·　다온')?'다온':f.a.endsWith('　·　다온의 목소리')?'다온':f.a.includes('　·　')?'윤하의 기록':(['운동장 느티나무 밑','그날 사진에 없는 사람','편집실','마지막 장면','버스 창가','그날을 떠올리며'].includes(f.a)?'윤하의 기록':f.a))+'</div><p>'+esc(t)+'</p><div class="row">'+(ops||[['다음　›']]).map(([label,key,val,jump],i)=>btn(label,()=>{if(key){s.v[key]=val;s.log.push('윤하의 선택　'+label)}if(s.i===62)motion([187],()=>step(jump),'',1100);else step(jump)},i===0&&(!ops||ops.length===1)?'go':'')).join('')+'</div></section>'
}
function work(n,title,prompt,main,buttons='',message=''){root.innerHTML=bg(n)+nav()+'<section class="work '+(!main?'solo':'')+'"><div class="prompt"><b>'+title+'</b>'+prompt+'</div>'+main+'<div class="actions">'+buttons+'</div><div role="status" class="tip">'+message+'</div></section>';save()}
function board(stuff){return '<div class="board">'+stuff+'</div>'}
function pin(x,y,a,fn,on=false){return btn(a,fn,'pin '+(on?'on':''),'style="left:'+x+'%;top:'+y+'%"')}
function tile(n,label,fn,on=false){return btn('<span>'+img(n)+'</span>'+label,fn,'tile '+(on?'on':''))}
function range(id,a,b,x,label){return '<input class="range" aria-label="'+label+'" id="'+id+'" type="range" min="'+a+'" max="'+b+'" value="'+x+'">'}
function point(fn){let el=$('.board');el.onclick=e=>{if(rolling)return;if(e.target.closest('button'))return;let r=el.getBoundingClientRect();fn((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)}}
function journal(n,id,title,question,extra){
 task('종이에 쓰거나 말로 답해도 돼. 입력하지 않고도 다음 장면을 볼 수 있어.',()=>{work(n,'취재 수첩　'+id+' / 4',title,'<section class="sheet">'+taskArt(207+id,'윤하의 취재 수첩')+'<b>'+question+'</b><p>'+extra+'</p><textarea aria-label="내 기록" maxlength="180" rows="3" placeholder="여기 쓰거나 종이에 그려 봐. 이름은 쓰지 마.">'+esc(s.answers[id]||'')+'</textarea></section>',btn('기록을 마쳤어',()=>{s.answers[id]||='종이 또는 말로 활동';step()},'go'));$('textarea').oninput=e=>{s.answers[id]=e.target.value;save()}})
}
const first='내일 맨 뒤에 같이 앉자.\n누가 더 오래 뜨나 내기하기!!\n진 사람 아이스크림 사기.　― 다온',last='그날 네가 카메라를 내려놓지 않았다면,\n나는 지금 여기 없었을지도 몰라.\n고마워!!';
function letter(t){return '<div class="letter">'+t.replaceAll('!!','<span style="color:#a23e26;letter-spacing:.1em">‼</span>')+'</div>'}
say(1,'월요일 아침　·　방학까지 열하루','매미 소리에 눈을 떴다. 머리맡에 수영 가방이 있었다. 어젯밤에 다 싸 놓은 건데.')
task('가방의 하얀 봉투와 은색 카메라를 눌러 봐. 수경에도 윤하의 기억이 있어.',t=>{
 let names=['수경','편지','카메라'],lines=['수경에 아직 가격표가 붙어 있다. 오늘 처음 쓰려고 했는데.','다온이는 느낌표를 꼭 두 개씩 쓴다.','학교에서 빌려 온 카메라다. 셔터는 좀 뻑뻑해도 사진은 잘 나온다.'];
 t.seen??=[];function get(i){motion([164+i],()=>inspect(i),lines[i],620)}function inspect(i){if(!t.seen.includes(i))t.seen.push(i);t.msg=lines[i];save();if(i===1)pop(letter(first)+btn('접어서 주머니에 넣기',()=>{close();motion([167],render,'쪽지는 주머니에 넣었다.')}));else render()}
 work(2,'어젯밤에 넣어 둔 것','다온이의 쪽지를 읽고 오늘 가져갈 카메라를 찾아 봐.',board(img(2)+[[28,54],[44,71],[70,75]].map(([x,y],i)=>pin(x,y,t.seen.includes(i)?'✓':'＋',()=>get(i),t.seen.includes(i))).join('')),t.seen.includes(1)&&t.seen.includes(2)?btn('카메라 챙기기',()=>win('다온의 내기 쪽지 끝엔 느낌표 두 개. 아이스크림은 진 사람이 사기!'),'go'):'',t.msg||'물건 위의 ＋를 눌러 봐.')
})
say(3,'엄마','윤하야. 오늘은 선생님하고 물 밖에서 보기로 했잖아. ……속상해?',[['원래 별로 안 하고 싶었어.','mood',0],['다온이랑 내기했는데.','mood',1],['그냥 학교에 안 가면 안 돼?','mood',2]])
say(3,'엄마',v=>['그래? 그럼 엄마가 가방 닫아 줄까?','아이스크림 내기? 그거 다음에도 할 수 있잖아.','엄마랑 조금 더 앉아 있다 갈까?'][v.mood])
say(4,'윤하','……내가 닫을게.',[['가방 내려놓기']])
say(5,'다온','너 오늘 수영 안 해? 그럼 내 멋있는 모습 좀 찍어 줘.')
say(5,'윤하','근데 얼굴은 어떡해? 멋있게 찍어 달라며.')
say(5,'다온','야! 너 지금 웃는 거 다 찍혔어. 창문 봐 봐.')
say(6,'버스 창가','얼른 소매로 눈을 닦았다. 창문에 이렇게 잘 비치는 줄 몰랐다.')
say(7,'해솔수영장　·　오전 10시','우리 반은 스물여덟 명이다. 둘씩 손을 잡으면 딱 열네 줄이 된다.')
say(8,'선생님','빌려 간 카메라 챙겼구나. 우리 반 사진기자 해 볼래? 선생님 옆 노란 선 안에서만 찍자. 싫다는 친구는 찍지 않고.')
say(27,'강사님','몸이 불편하면 먼저 말해 줘. 준비운동부터 하고, 자기 몸에 맞는 조끼를 입자. 마지막 확인은 내가 할게.')
task('사진 속 위아래 검은 버클 두 곳을 눌러 보고 끈까지 확인해. 실제로 입을 땐 어른과 함께 제품에 달린 끈을 모두 확인해.',t=>{
 t.ok??=[];function pick(i){motion([168+i],()=>checked(i),['위 잠금을 확인해.','아래 잠금도 확인해.','끈을 따라 손으로 짚어 봐.'][i],550)}function checked(i){if(!t.ok.includes(i))t.ok.push(i);t.msg=['윗버클이 잘 잠겼어.','아랫버클도 잠겼어.','끈이 꼬이지 않았어. 몸에 잘 맞는지 강사님에게 부탁하자.'][i];render()}
 work(28,'다온이 부탁한 사진','짝꿍의 조끼 사진에서 잠금 두 곳과 옆으로 뻗은 검은 끈을 눌러 확인해.',board(img(28)+t.ok.map(i=>pin([45,46,71][i],[28,74,31][i],'✓',()=>pick(i),true)).join('')),t.ok.length===3?btn('강사님과 한 번 더 확인',()=>motion([171],()=>win('몸에 맞는 조끼를 입고 버클과 모든 끈을 어른과 함께 확인한다.'),'강사님이 마지막으로 확인해 주셨어.',850),'go'):btn('더 가까이 보기',()=>pop('<div class="film">'+img(28)+'</div>가운데 검은 잠금 두 개와 그 옆의 납작한 검은 띠를 찾아 봐.'+btn('돌아가기',close))),t.msg||t.ok.length+' / 3');
 point((x,y)=>{if(Math.abs(y-.29)>.15&&Math.abs(y-.74)>.16)return miss('주황색 천 위에 검은 띠가 두 줄 있어.');if(x>.33&&x<.57)pick(y<.5?0:1);else if(x>.14&&x<.8)pick(2);else miss('끈이 있는 몸통 쪽을 보자.')})
})
say(27,'건우','잠깐! 아직 눈 감고 있어! 내가 눈 뜨면 찍어!')
task('배율을 가장 작게 하고 초점을 가운데쯤 맞춰. 양쪽 끝 친구와 창문까지 보이면 셔터를 눌러.',(t,v)=>{
 t.zoom??=146;t.focus??=14;
 work(45,'첫 단체사진','친구들이 다 나오게 배율을 줄이고, 초점을 맞춰 찍어 줘.',board(img(45,'','transform:scale('+t.zoom/100+');filter:blur('+Math.abs(t.focus-60)/11+'px)')+'<div class="frame" style="inset:1%"></div><small class="stamp">▣　01</small>'),'<label>배율 '+range('zoom',100,180,t.zoom,'배율')+'</label><label>초점 '+range('focus',0,100,t.focus,'초점')+'</label>'+btn('◉ 셔터',()=>{if(t.zoom>104)return miss('맨 앞줄 양 끝이 잘렸어. 배율을 더 줄이자.');if(Math.abs(t.focus-60)>11)return miss('얼굴이 흐릿해. 초점 막대를 움직이면 선명해지는 곳이 있어.');v.photo=45;sound('shot');motion([206,207,45],()=>win('첫 사진을 저장했다. 세 줄, 한 줄에 아홉 명씩.'),'찰칵. 다 같이 웃었던 순간.',430)},'go'),'')
 function change(){let a=$('.board .art');a.style.transform='scale('+t.zoom/100+')';a.style.filter='blur('+Math.abs(t.focus-60)/11+'px)';tip((t.zoom<=104?'모두 보인다.':'가장자리가 잘린다.')+(Math.abs(t.focus-60)<=11?' 눈동자까지 또렷해!':' 아직 흐릿해.'))}
 for(let id of ['zoom','focus']){
 let input=$('#'+id)
 input.oninput=e=>{t[id]=+e.target.value;change()}
 input.onchange=()=>{if(!t[id+'Used']){t[id+'Used']=true;motion([id==='zoom'?204:205],change,'',330)}}
 }change()
})
say(29,'오전 10시 46분　·　다온의 목소리','와, 서우는 천장 보면서 저렇게 오래 떠 있어? 나도 선생님 손 잡고 해 봐야지.')
say(30,'오전 11시 11분　·　다온','윤하야! 이번엔 동영상! 내가 윙크할 때부터 찍어!')
say(11,'오전 11시 13분','철컥. 화면에 의자 다리만 남았다. 누군가 호루라기를 불었다.')
mark('edit',1)
say(9,'나흘 뒤　·　금요일','다음 주 영화제에는 우리 반의 여름을 틀기로 했다. 다온이는 내가 찍은 윙크를 꼭 넣어 달라고 했다.')
say(10,'윤하','그날 안전요원 선생님이 한 명을 구해 주셨다. 모두 무사했지만, 선생님을 따라 나오느라 난 누군지 못 봤다.')
say(10,'윤하','동영상 파일이 숫자 하나만큼 건너뛰었어. 11시 12분에 뭐가 찍혔지?')
task('필름을 움직여 11시 12분 8초에 끊긴 소리와 55초에 시작되는 다음 소리를 각각 눌러 표시해.',t=>{
 t.x??=0;t.cuts??=[];let x=t.x,tm=y=>'11:12:'+String(y).padStart(2,'0'),msg=x<8?'다온　“야! 저기 좀 봐.”':x===8?'뚝. 마지막 소리가 끊겼다.':x<55?'읽을 수 없는 부분':x===55?'철컥. 바닥에 닿는 소리.':'윤하　“그쪽 말고요! 아까는……”';
 work(10,'끊긴 필름','소리가 끊긴 순간과 다시 들린 순간을 찾아 두 번 표시해.',board(img(reelAt(x),'',x>8&&x<55?'filter:grayscale(1) brightness(.4)':'')+'<div class="stamp">'+tm(x)+'</div><div class="wave">'+Array.from({length:60},(_,i)=>'<i style="height:'+(i===x?100:i>8&&i<55?5:30+(i*43)%60)+'%;background:'+(i===x?'#ff7541':t.cuts.includes(i)?'#74e7c4':'white')+'"></i>').join('')+'</div>'),range('scrub',0,59,x,'필름 시간')+btn('−1초',()=>move(x-1))+btn('＋1초',()=>move(x+1))+ (t.cuts.length===2?btn('두 지점 비교',()=>motion([239],()=>win('11시 12분 08초부터 55초까지 47초가 비어 있다.'),'두 표시 사이, 사라진 47초.',620),'go'):btn('표시 '+t.cuts.length+'/2',()=>{if(![8,55].includes(x))return miss('흰 막대가 갑자기 낮아지거나 다시 높아지는 경계를 찾아. 08초와 55초를 보자.');if(!t.cuts.includes(x))t.cuts.push(x);motion(x===8?[237,199]:[238,199],render,'편집할 지점을 남겼다.',390)},'go')),msg);
 function reelAt(y){return y<3?30:y<6?46:y<8?47:y===8?133:y<55?236:y===55?134:11}
 function move(y){t.x=Math.max(0,Math.min(59,y));render()}
 $('#scrub').oninput=e=>{let y=+e.target.value;$('.stamp').textContent=tm(y);$('.board .art').outerHTML=img(reelAt(y),'',y>8&&y<55?'filter:grayscale(1) brightness(.4)':'');$('.wave').style.setProperty('--x',y);document.querySelectorAll('.wave i').forEach((el,i)=>el.style.background=i===y?'#ff7541':'white')};$('#scrub').onchange=e=>move(+e.target.value)
})
say(10,'윤하','47초. 내가 카메라를 내려놓은 바로 그때다. 누가 지운 걸까?')
say(12,'월요일 아침　·　내 책상','손끝에 종이가 걸렸다. 반으로 접고, 또 반으로 접은 쪽지였다.')
task('쪽지를 펼치면 누가 보냈는지 생각해 봐. 아직은 틀려도 괜찮아.',t=>work(12,'이름 없는 쪽지','',t.open?'<div class="sheet">'+letter(last)+'</div>':board(img(12)),t.open?btn('누가 보냈을까?',()=>win('이름 없는 편지. 카메라를 내려놓아 줘서 고맙대. 끝에 느낌표가 두 개다.')):btn('쪽지 펼치기',()=>{sound('page');motion([172,173,174],()=>{t.open=true;render()},'접힌 종이를 조심스레 폈다.',345)},'go')))
journal(12,1,'내 첫 추리','편지 속 ‘나’는 누구일까? 왜 그렇게 생각했어?','종이 첫 칸에 예상한 친구와 이유를 남겨 둬. 마지막에 다시 펴 보자.')
mark('friends',2)
say(9,'쉬는 시간','다온이는 내 우유에 빨대까지 꽂아 줬다. 내 청소 당번도 대신했다. 평소엔 자기 것도 맨날 까먹으면서.')
task('세 친구에게 모두 말을 걸어 봐. 건우에게 그림을 부탁하면 기둥이 보여.',(t,v)=>{
 const people=['다온','서우','건우'],portraits=[13,14,15],talk=[['윙크? 아, 그거 빼자. 영상 꼭 찾아야 돼? 그냥 다른 거 넣으면 안 돼?','내 빨간 수모가 물에 떨어졌어. 나도 그때 고개를 돌렸거든. 그 뒤론…… 잘 모르겠어.'],['내가 저 끝까지 수영할 수 있다고 했었지? 다음에 보여 줄게.','이 노란 띠? 할머니가 주셨어. 수영할 때도 안 빼. 근데 너 오늘 왜 자꾸 그날 얘기만 해?'],['나 진짜 봤어. 다른 애들은 웃고 있었는데 딱 한 명만 입이 물에 자꾸 잠겼어.','소리를 안 질러서 나도 헷갈렸어. 내가 본 데를 그려 줄게. 여기 파란색 보이지?']];
 t.met??=[];let i=t.who;
 if(t.match){
 let matches=[['다온','서우','건우'],['기둥 옆 아이를 그렸다.','빨간 수모를 떨어뜨렸다.','노란 손목띠를 늘 찬다.']];
 t.links??=[];let j=t.links.length;let order=[1,2,0];
 work(9,'세 사람의 말과 사진 잇기','메모를 남긴 친구의 사진을 눌러.','<div class="strip">'+people.map((a,k)=>tile(t.links.includes(k)?[112,113,188][k]:portraits[k],a+(t.links.includes(k)?' ✓':''),()=>{if(t.links.includes(k))return;if(order[k]!==j)return miss(['직접 그린 그림을 보여 준 친구였어.','내게 윙크해 보이던 친구였어.','할머니가 주셨다고 했어.'][j]);t.links.push(k);if(j===2){win('빨간 수모는 다온의 것. 서우는 노란 손목띠. 건우는 파란 기둥을 그렸다.')}else render()},t.links.includes(k))).join('')+'</div>',btn('다시 듣기',()=>{t.match=false;render()}),matches[1][j]);return
 }
 if(i===undefined)return work(9,'한 명씩, 둘만 있을 때','그날 네 자리에서 뭐가 보였어?','<div class="strip">'+people.map((p,j)=>tile(portraits[j],p+(t.met.includes(j)?' ✓':''),()=>{t.who=j;t.b=false;render()})).join('')+'</div>',t.met.length===3?btn('세 사람의 말 잇기',()=>{t.match=true;render()},'go'):'',t.met.length+' / 3');
 function again(a){if(i===2)v.listen=a;t.b=true;render()}
 let line=i===2&&t.b&&!v.listen?'너도 못 믿겠지? 그래서 그림을 그렸어. 내가 본 곳은 여기야.':talk[i][+t.b]
 work(9,people[i],'',board(img(t.b?[112,113,188][i]:portraits[i])),t.b?btn('교실로 돌아가기',()=>{if(!t.met.includes(i))t.met.push(i);s.log.push(people[i]+'　'+talk[i][0],people[i]+'　'+line);delete t.who;render()}):i===2?btn('어디였는지 그려 줄래?',()=>again(true))+btn('또 장난이지?',()=>again(false)):btn(['그때 네 빨간 수모는?','손목에 그건 뭐야?'][i],()=>again(true)),line)
})
say(16,'건우',v=>v.listen?'고마워. 내 말 끝까지 들어 준 거 너밖에 없어.':'너 아까 나한테 장난이라고 했잖아. 그림은 두고 갈게. 이번엔 진짜야.')
say(17,'선생님','확실하지 않아도 괜찮아. 이상하면 바로 어른한테 말해 줘. 물에 빠진 사람이 큰 소리로 부르지 못할 때도 있거든.')
say(10,'윤하','카메라에 동영상 말고 연속 사진도 있잖아! 윙크할 때 셔터를 길게 눌렀었어.')
mark('compare',3)
task('두 사진을 차례로 눌러 자리를 바꿔. 윙크 → 뒤돌아보기 → 아이만 보임 → 수모만 보임 순서야.',t=>{
 t.list??=[48,46,49,47];function swap(i){if(t.sel==null){t.sel=i;render();return}
 let j=t.sel;t.sel=null
 if(j===i){render();return}
 sound('page');motion([196,197],()=>{[t.list[j],t.list[i]]=[t.list[i],t.list[j]];render()},'두 사진의 자리를 바꾼다.',290)}
 work(10,'뒤섞인 연속 사진','두 장을 눌러 자리를 바꿔. 다온이 윙크를 하고 돌아본 다음 화면 밖으로 나갔어.','<div class="strip quad">'+t.list.map((n,i)=>tile(n,(i+1)+'번째',()=>swap(i),i===t.sel)).join('')+'</div>',btn('이어 보기',()=>{let k=t.list.findIndex((v,j)=>v!==46+j);if(k>=0)return miss(['맨 처음에 다온이는 카메라를 보고 웃었어.','그다음에 다온이가 고개를 돌렸어.','다온이가 화면에서 사라진 뒤에도 검은 수모가 보여.','빨간 수모만 마지막에 남았어.'][k]);motion([46,47,48,49],()=>win('다온이가 뒤돌아본 다음에도 검은 수모를 쓴 아이가 보였다.'),'한 장씩, 시간 순서대로.',530)},'go'),t.sel==null?'사진을 누르면 테두리가 생겨.':'어느 사진과 바꿀까?')
})
task('세 번째 사진에서 가운데 아이의 노란 손목띠를 눌러. 마지막 사진에서는 오른쪽 빨간 수모를 눌러 두 표시를 비교해.',t=>{
 t.j??=3;t.tags??={};let j=t.j;
 work(10,'두 자리를 표시해 봐','마지막으로 아이가 보인 사진에서 노란 손목띠를, 그다음 사진에서 빨간 수모를 눌러.',board(img(46+j)+'<div class="stamp">'+(j+1)+' / 4</div>'+Object.entries(t.tags).map(([k,[x,y]])=>'<i class="flag" style="left:'+x+'%;top:'+y+'%">'+(k===String(j)?'✓':'·')+'</i>').join('')),Array.from({length:4},(_,k)=>btn((k+1)+'장',()=>{t.j=k;render()},j===k?'on':'')).join('')+(t.tags[2]&&t.tags[3]?btn('두 위치 겹쳐 보기',()=>{motion([198],()=>{t.overlay=true;render()},'같은 기둥 위에 두 장을 포갠다.',600)},'go'):''),t.tags[j]?(j===2?'가운데 파란 기둥 앞이야.':'수모는 오른쪽 초록 기둥 앞이야.'):'사진 번호를 눌러 앞뒤로 움직여 봐.')
 if(t.overlay){work(10,'사진을 포개 보니','수모가 있는 곳과 아이를 마지막으로 본 곳이 달라.',board(img(48)+img(49,'','clip-path:inset(0 0 0 72%)')+'<span class="stamp" style="left:35%;top:30%">사람 · 마지막</span><span class="stamp" style="left:74%;top:49%">수모</span>'),btn('손목띠 확대',()=>win('마지막으로 본 사람은 파란 기둥 앞. 수모만 오른쪽에 있었다.')));return}
 point((x,y)=>{if(j===2&&Math.abs(x-.44)<.13&&Math.abs(y-.77)<.17)t.tags[j]=[44,76];else if(j===3&&x>.7&&Math.abs(y-.67)<.19)t.tags[j]=[85,67];else return miss(j<2?'아직 뒤의 사진에도 아이가 보일까?':j===2?'아이 손목에 노란 띠가 보여.':'오른쪽 물 위에 빨간 물건이 보여.');motion([j===2?190:191],render,'발견한 곳을 확대했다.',600)})
})
say(40,'윤하','이 노란 띠…… 서우가 할머니한테 받았다는 거잖아.')
journal(16,2,'건우의 그림 옆에','기둥을 세 개 그려. 아이를 마지막으로 본 곳에는 동그라미, 수모에는 별을 그려 봐.','두 곳이 다른데, 신고할 때는 어떤 말을 해야 할까? 지금 보이지 않는 것도 솔직하게 말해 봐.')
task('화면에서 눈을 떼고 쉬어도 돼. 휴식 뒤에 계속하기를 눌러.',()=>work(43,'잠깐, 쉬는 시간','서우를 찾아가기 전에 창밖을 보며 눈을 쉬자.',board(img(43)),btn('5분 쉬기',rest)+btn('서우에게 가기',()=>step())))
mark('privacy',4)
say(18,'방과 후　·　빈 교실','한참을 기다렸다. 서우가 고개를 들 때까지.')
say(20,'윤하','서우야. 그날 파란 기둥 앞에 있던 사람…… 너야?')
say(19,'서우','나 수영 잘해. 진짜야. 엄마랑 가는 수영장에선 저 끝까지 간단 말이야.')
say(19,'서우','조끼 수업 끝나고 선생님이랑 벽 잡고 연습할 때였어. 잠깐 손이 미끄러졌는데…… 발이 안 닿으니까 아무 생각도 안 났어.')
say(19,'서우','나, 수영 잘한다고 자랑했잖아. 도와 달라고 하면 애들이 웃을 것 같았어.',[['나라도 무서웠을 것 같아.','care',1],['말없이 옆에 앉는다.','care',2],['왜 말을 안 했어?','care',3]])
say(20,'서우',v=>['','응. 나 지금도 그때 생각하면 손이 차가워져.','……너 이렇게 가만히 있어 주는 거 좋다.','나도 하려고 했어. 입을 벌리면 물이 들어와서…… 말이 안 나왔어.'][v.care])
say(19,'서우','근데 윤하야. 너 그때 찍은 거…… 지워 주면 안 돼? 내 독사진도 빼 줘. 다들 나만 쳐다볼 것 같아.')
say(20,'윤하','교실에서 안 틀게. 필요한 기록은 선생님께 맡기고, 내 영화에선 빼자.',[['서우와 같이 장면을 뺀다.','privacy','together'],['선생님께 따로 부탁한다.','privacy','teacher']])
say(v=>v.privacy==='teacher'?17:20,'편집실',v=>v.privacy==='teacher'?'선생님이 원본을 맡아 주셨다. “네가 본 일은 나한테 말해도 돼. 다른 친구한테 다 보여 줄 필요는 없지.”':'서우가 의자를 당겨 내 옆에 앉았다. “나, 이 사진은 괜찮아. 우리 다 같이 웃는 거.”')
task('영화에 넣지 않을 두 장면을 눌러 빼 줘. 손목띠가 보이는 사고 장면과 서우가 혼자 찍힌 사진이야.',(t,v)=>{
 t.off??=[];let clips=[[5,'버스 장난'],[48,'물에서 힘들 때'],[45,'단체사진'],[14,'서우 단독 사진']];
 work(10,'우리 반에 보여 줄 필름','사고 장면과 서우가 원치 않는 개인 사진을 눌러 빼 줘. 한 번 더 누르면 돌아와.','<div class="strip quad">'+clips.map(([n,a],j)=>tile(t.off.includes(j)?201:n,t.off.includes(j)?'제외함 ↶':a,()=>{let undo=t.off.includes(j);motion(undo?[196]:[200,201],()=>{t.off=undo?t.off.filter(x=>x!==j):[...t.off,j];render()},undo?'사진을 다시 꺼냈다.':'상영하지 않을 사진은 봉투에.',285)},t.off.includes(j))).join('')+'</div>',btn('상영본 저장',()=>{if(t.off.length!==2||![1,3].every(j=>t.off.includes(j)))return miss('물에서 힘들 때와 혼자 찍은 사진은 빼고 싶대.');v.clips=[5,45];win('서우가 원하지 않는 장면은 영화에서 뺐다. 위험한 일은 믿을 수 있는 어른에게 알린다.')},'go'),'원본은 선생님이 안전하게 보관해.')
})
say(20,'서우','네가 궁금한 건 그 47초지? 화면 다시 안 봐도 돼. 내가 기억하는 데까진 얘기해 줄게.')
mark('angles',5)
say(32,'서우가 본 천장','천장에 창문이 되게 많더라. 분명 아까는 저걸 보고 물 위에 누워 있었는데.')
say(29,'강사님의 목소리','등을 대고 뜨는 연습을 할 땐 내 손이 받쳐 줄 거야. 힘을 빼고, 얼굴을 하늘로 향해서 숨 쉴 수 있게 해 보자.')
task('슬라이더를 움직여 시선을 천장 쪽으로 돌리고 몸의 긴장을 풀어 봐. 등으로 뜨는 자세를 그림으로 떠올리는 활동이야.',t=>{
 t.a??=15;t.b??=85;work(29,'서우가 기억한 연습','시선은 바닥에서 천장으로, 몸은 뻣뻣한 상태에서 편안하게 바꿔 봐.',board(img(176,'float')+'<div class="stamp">강사님이 받쳐 준 연습 장면</div>'),'<label>바닥 '+range('sky',0,100,t.a,'바닥에서 천장으로')+' 천장</label><label>편안 '+range('soft',0,100,t.b,'몸의 긴장')+' 뻣뻣</label>'+btn('떠올리기',()=>{if(t.a<74||t.b>26)return miss('얼굴은 위로, 힘은 빼고. 하늘이 보이게 누웠을 때를 생각해.');win('등으로 뜨기는 강사와 함께 연습한다. 얼굴을 위로 향하고 힘을 빼서 숨 쉴 수 있게 한다.')},'go'))
 function change(){let pose=t.a<34?0:t.a<74?1:t.b>26?2:3
 $('.float').outerHTML=img(176+pose,'float')
 tip(t.a>=74&&t.b<=26?'얼굴이 위를 향하고 어깨가 편안해졌어.':'강사님이 손으로 등을 받치고 있어.')}
 $('#sky').oninput=e=>{t.a=+e.target.value;change()};$('#soft').oninput=e=>{t.b=+e.target.value;change()};change()
})
say(20,'서우','그런데 그땐 몸이 말을 안 듣더라. 누가 선생님을 불러서 정말 다행이었어.')
say(15,'건우가 들은 소리','난 처음에 서우가 장난치는 줄 알았어. 옆 애도 “쟤 수영 잘하잖아” 그랬어.')
say(16,'건우','내가 또 틀리면 애들이 뭐라 할 텐데. 그래도……',[['“선생님, 저 친구 좀 봐 주세요!”','warn',1],['조금 더 지켜볼까?','warn',0]])
say(27,'강사님',v=>v.warn?'잘 불렀어. 장난이었대도 괜찮아. 확인하는 건 선생님이 할 일이야.':'자세히 보려다 늦을 수 있어. 이상하다 싶을 때 바로 불러 줘. 틀려도 괜찮아.')
say(31,'다온이 본 것','건우가 선생님을 불렀어. 나도 고개를 돌렸는데, 서우가 바로 저 앞에 있는 거야.')
say(22,'다온','손만 뻗으면 잡을 수 있을 것 같았어. 벽을 놓으려는데 누가 소리쳤어. 그게…… 너였어.')
journal(22,3,'세 친구의 자리','건우에게 해 주고 싶은 말과 다온을 멈출 말을 한 줄씩 적어 봐.','건우는 확신이 없었고, 다온은 직접 가려고 했어. 짧게 외칠 수 있는 말이면 돼.')
mark('replay',6)
say(10,'윤하','그제야 기억났다. 내 눈에 제일 크게 보인 건 다온이의 얼굴이었다. 렌즈를 내리기 전까지는.')
say(30,'그날　·　11시 12분 08초','필름 대신 우리 넷의 기억을 이었다. 이번엔 내가 봤던 자리에서.')
task('아래쪽으로 화면을 밀거나 카메라 내리기를 눌러. 바깥이 보이면 강사님을 불러. 다온이에겐 벽을 놓고 다가가지 말라고 외쳐.',t=>{
 t.level??=0;t.down??=0;let k=t.level;
 if(!k){work(30,'건우　“저기 좀 봐!”','카메라를 아래로 내려 봐.',board(img(47)+'<div class="camera">'+img(46,'','transform:scale(1.85);transform-origin:10% 60%')+'<span class="frame"></span><span class="stamp">🔴 REC　11:12:08</span></div>'),btn('카메라 내리기 ↓',lower,'go'),'지금은 사진을 더 찍을 때가 아니야.')
 const box=$('.board'),camera=$('.camera')
 let startY,frame=-1
 function pose(y){
  let f=Math.min(3,Math.floor(y/Math.max(1,box.clientHeight*.10)))
  if(f===frame)return
  frame=f
  if(f<0){camera.innerHTML=img(46,'','transform:scale(1.85);transform-origin:10% 60%')+'<span class="frame"></span><span class="stamp">● REC　11:12:08</span>';return}
  camera.innerHTML=img(180+f)
 }
 box.onpointerdown=e=>{if(rolling||!e.isPrimary)return;startY=e.clientY;box.setPointerCapture(e.pointerId)}
 box.onpointermove=e=>{if(startY!=null)pose(e.clientY-startY)}
 box.onpointerup=e=>{
  if(startY==null)return
  if(e.clientY-startY>box.clientHeight*.21)lower()
  else pose(-1)
  startY=null
 }
 box.onpointercancel=()=>{startY=null;pose(-1)}
 function lower(){if(rolling)return;sound('page')
  motion([180,181,182,183].slice(Math.max(0,frame)),()=>{t.level=1;render()},'카메라를 내려놓았다.',225)
 }
 return}
 if(k===1)work(47,'윤하　“누가 물에서 못 나와!”','안전한 자리에서 지금 바로 소리쳐.',board(img(47)),btn('강사님! 파란 기둥 앞에요!',()=>motion([184],()=>{t.level++;render()},'강사님이 고개를 돌렸다.',680),'go')+btn('이름부터 확인할까?',()=>miss('이름을 몰라도 돼. 곧바로 어른을 불러!')))
 if(k===2)work(31,'다온이가 벽에서 손을 떼려고 해!','다온이에게 외쳐 줘.',board(img(31)),btn('수영 잘하니까 네가 가!',()=>miss('다온이까지 위험해져. 어른과 안전요원에게 맡겨.'))+btn('가지 마! 벽 잡고 선생님 불러!',()=>motion([185],()=>{t.level++;render()},'다온이가 벽을 꼭 잡았다.',740)))
 if(k===3)work(33,'강사님　“마지막으로 어디서 봤어?”','아이를 마지막으로 본 자리를 눌러 가리켜.',board(img(49)+[17,50,83].map((x,i)=>pin(x,49,['왼쪽','가운데','오른쪽'][i],()=>{if(i!==1)return miss(i===2?'그쪽은 수모가 보여. 아이를 봤던 건 어느 기둥 앞이지?':'건우가 파란 기둥을 그렸어.');s.v.point='가운데 파란 기둥';motion([186],()=>win('내가 본 마지막 위치와 지금 보이는 것을 구분해 알렸다. 친구에게 직접 가지 말라고 외쳤다.'),'내가 마지막으로 본 곳을 가리켰다.',650)})).join('')),'','처음 본 자리와 지금 보이는 게 다를 수 있어.')
})
say(33,'윤하','가운데 파란 기둥 앞에서 마지막으로 봤어요! 지금은 오른쪽에 모자만 보여요!')
say(34,'11시 12분　·　물 밖','강사님은 벌써 움직이고 있었다. 안전요원이 서우를 구하는 동안 다른 선생님이 바로 119에 신고했다.')
say(35,'다른 반 선생님','해솔수영장 1층 어린이 풀입니다. 아이 한 명이 물에서 나오지 못해요. 지금 안전요원이 구조 중입니다.')
say(11,'11시 12분 55초','의자에 내려놓은 카메라가 끈에 걸려 바닥에 툭 떨어졌다. 그 소리부터 다시 남아 있었다.')
say(17,'선생님','카메라가 떨어지면서 저장 중이던 파일이 망가졌대. 아무도 지운 게 아니었어. 다친 친구는 어른들이 끝까지 돌봤단다.')
say(10,'윤하','영상이 비어 있던 47초에 내가 한 말이 제일 많았다. 그럼 이 편지는 서우가……?')
mark('bench',7)
say(20,'윤하','편지 고마워. 나 영화에서 그 장면 뺐어.')
say(20,'서우','무슨 편지? 나 아닌데?')
task('두 쪽지에 반복되는 느낌표를 찾아 각각 눌러 봐. 단서만으로 확정하지 말고 직접 물어보자.',t=>{
 t.sel??=[];function line(str,id){return '<div class="letter">'+str.split(/(!!|내일|고마워|다온|카메라)/).map(x=>['!!','내일','고마워','다온','카메라'].includes(x)?btn(x,()=>{if(x!=='!!')return miss('두 장에서 똑같이 쓴 문장 부호가 있어.');if(!t.sel.includes(id))t.sel.push(id);render()},t.sel.includes(id)&&x==='!!'?'on':''):x).join('')+'</div>'}
 work(12,'주머니에 남아 있던 쪽지','두 장에 똑같이 남긴 버릇을 한 군데씩 눌러 봐.','<div class="sheet slip">'+taskArt(175,'두 장의 쪽지')+line(first,0)+'<hr>'+line(last,1)+'</div>',t.sel.length===2?btn('다온이에게 물어보기',()=>win('다온의 쪽지처럼 느낌표가 두 개다. 직접 확인해 보자.'),'go'):'','같은 버릇을 가진 사람이 또 있을지도 몰라.')
})
say(23,'운동장 느티나무 밑','다온이는 혼자 아이스크림 두 개를 들고 있었다. 한쪽에서 분홍색 물이 뚝뚝 떨어졌다.')
say(22,'윤하','너지. 그 편지.')
say(24,'다온','……아. 느낌표 하나만 쓸걸.')
say(22,'다온','나도 수영 잘하니까 가서 잡아당기면 되는 줄 알았어. 선생님이 그러다가 나까지 위험해질 수 있었다고 하셨어.')
say(24,'다온','그때는 하나도 안 무서웠는데, 집에 가니까 무섭더라. 네가 나까지 말려 줬잖아.')
say(22,'윤하','그런데 왜 나한테 말 안 했어?')
say(24,'다온','너 수영 못 해서 속상했잖아. 내 얘기까지 하면 더 속상할까 봐.')
say(6,'윤하',v=>v.mood===1?'나 내기 못 해서 조금만 속상했거든?':'내가 언제 속상해했어?')
say(24,'다온','너 버스에서 울었잖아. 창문에 다 비쳤거든.')
say(26,'윤하','그날 우리는 아이스크림이 다 녹을 때까지 벤치에 앉아 있었다. 다온이는 내일 새로 사 주겠다고 했다.')
mark('premiere',8)
say(25,'영화제 전날　·　마지막 편집','서우랑 약속한 대로 우리 모두가 보여 줘도 좋다고 한 장면만 남겼다. 끝에 어떤 장면을 넣을까?')
task('원하는 마지막 장면을 골라. 처음 찍은 단체사진은 끝에 다 함께 다시 볼 거야.',(t,v)=>{
 if(!t.sorted){
 t.order??=[...v.clips].reverse()
 work(10,'필름 두 장을 이어 붙여 봐','첫 번째로 보여 줄 사진을 눌러. 이번엔 네가 감독이야.','<div class="strip">'+t.order.map((n,i)=>tile(n,n===45?'단체사진':'버스에서',()=>{if(i)t.order.reverse();t.chosen=true;render()},t.chosen&&i===0)).join('')+'</div>',t.chosen?btn('이 순서로 편집',()=>{motion([202],()=>{v.clips=t.order;t.sorted=true;render()},'순서대로 필름을 연결했다.',570)},'go'):'','왼쪽부터 재생돼.');return}
 const names=['한 장에 모두','카메라 뒤의 기록','서우와 지킨 약속','새로 찍을 한 컷'];work(10,'마지막 장면','내가 간직하고 싶은 이야기를 골라 봐.','<div class="strip quad">'+[45,8,20,7].map((n,i)=>tile(n,names[i],()=>{t.k=i;render()},i===t.k)).join('')+'</div>',t.k!=null?btn('이 결말로 상영',()=>{motion([203,25],()=>{v.end=t.k;step()},'상영이 시작됩니다.',650)},'go'):'',t.k==null?'정답은 없어.':["단체사진에 담긴 친구들 표정을 가까이 비춘다.","촬영한 사람의 이름과 그날 도운 일을 자막에 쓴다.","서우와 고른 창가 풍경으로 비밀을 지킨다.","내일 다 함께 찍을 사진 자리를 비워 둔다."][t.k])
})
task('아래 필름의 장면을 누르면 그 장면부터 다시 볼 수 있어. 마지막 컷이 지나면 교실로 돌아와.',(t,v)=>{
 const frames=[...v.clips,[45,8,43,7][v.end]],captions=[...v.clips.map(n=>n===5?'맨 뒷자리. 다온이가 먼저 웃었다.':'우리 반의 첫 단체사진'), ['웃던 얼굴들을 가까이에서','촬영 윤하 · 보고 알린 사람','이 풍경은 우리 둘이 골랐습니다.','여기에 내일 찍을 사진이 들어갑니다.'][v.end]];
 t.play??=0;
 function jump(x){t.play=x;render()}
 work(25,'금요일　·　우리 반 영화제','다온이가 얼굴을 찌푸리자 모두 웃었다. 서우도 내 옆에서 팝콘을 먹었다.',board(img(frames[t.play],t.play===2&&v.end===0?'magnify':'project')+'<div class="stamp">▶　0'+(t.play+1)+' / 03</div>'),frames.map((n,i)=>btn('컷 '+(i+1),()=>jump(i),i===t.play?'on':'')).join('')+btn(t.play===2?'교실로':'다음 컷',()=>t.play===2?step():jump(t.play+1),'go'),captions[t.play])
 if(t.play<2)ticker=setInterval(()=>{if(!paper.open&&!document.hidden){sound('page');jump(t.play+1)}},3900)
})
say(v=>[45,8,43,7][v.end],'마지막 장면',v=>['단체사진 가운데를 크게 비췄다. 맨 앞줄 건우가 자기 눈이 떠져 있나 확인하러 일어났다.','“촬영 윤하. 물 밖에서 친구를 보고, 어른을 부른 사람.” 내 이름이 사라질 때까지 다온이가 박수를 쳤다.','창문에 비친 물결만 조용히 흔들렸다. 서우가 내 손바닥에 손가락으로 썼다. “고마워.”','“다음 사진은 여기.” 빈칸이 나오자 건우가 손을 들었다. “나 타이머 맞출 줄 알아!”'][v.end])
say(25,'건우','잠깐! 첫 사진 다시 보여 줘. 아홉 명씩 세 줄이면 스물일곱이잖아. 우리 반 한 명 어디 갔어?')
say(25,'다온','야. 그럼 저 사진은 누가 찍었는데?')
task('버스에서도 윤하의 얼굴이 창에 비쳤어. 사진 맨 오른쪽 위 창문을 눌러 봐.',(t,v)=>{
 work(25,'처음 찍었던 바로 그 사진','사진을 누르면 그 자리가 커져. 스물여덟 번째 친구를 찾아 봐.',board(img(v.photo,'','transform-origin:'+((t.x??.5)*100)+'% '+((t.y??.5)*100)+'%;transform:scale('+(t.x==null?1:3)+')')),(t.found?btn('윤하야!',()=>motion([42],()=>win('사진 오른쪽 창에 카메라를 든 윤하가 처음부터 있었다.'),'카메라를 들고 있던 나.',970),'go'):btn('전체 사진',()=>{s.t={};render()})),t.found?'유리창에 노란 옷을 입은 아이가 비쳤다.':t.x==null?'세 줄 밖도 자세히 봐.':'버스에서 다온이가 했던 말이 생각나. 전체 사진으로 돌아가 창을 찾아보자.')
 point((x,y)=>{if(t.found)return;if(t.x!=null){x=t.x+(x-t.x)/3;y=t.y+(y-t.y)/3}t.x=x;t.y=y;if(x>.879&&y<.226){t.x=.969;t.y=.105;t.found=true;sound('shot')}render()})
})
say(42,'선생님','그럼 이제 몇 명이지?')
say(25,'우리 반','스물여덟 명이요!')
say(23,'다온','야, 진 사람이 아이스크림 사기. 기억나?')
say(24,'윤하','수영도 안 했는데 내가 어떻게 이겨?')
say(50,'다온','그러니까 내가 졌다고.')
const ends=['스물여덟 명','카메라 뒤의 아이','보여 주지 않은 영상','다시 찍는 여름'];
say(45,'윤하','우리 반은 스물여덟 명이다.\n그날 찍은 사진에는 스물여덟 명이 모두 있었다.',[['사진첩 덮기']])
task('마지막은 새로운 장소야. 생존수영에서 배운 것을 반 친구들에게 전할 짧은 장면을 만들어 봐.',(t,v)=>work(26,'끝　·　'+ends[v.end],'촬영 윤하　　출연 우리 반 스물여덟 명',board(img(160+v.end)),btn('방학 편지 열기',()=>step(),'go'),['건우가 사진 둘레에 우리 이름을 하나씩 썼다. 내 이름은 창문 옆이었다.','카메라를 돌려드리는데 선생님이 기자 이름표를 내게 주셨다. 이름 아래에는 ‘찍지 말아야 할 때를 아는 사람’이라고 쓰여 있었다.','서우가 내 손에 작은 사진을 쥐여 줬다. 빈 수영장에 햇빛만 가득했다. 뒷면엔 ‘이건 우리 둘만 보자.’','타이머가 울리기 전에 서우랑 다온이가 내 자리를 비워 줬다. 이번에는 카메라 앞에서 맘껏 웃었다.'][v.end]))
say(44,'여름방학　·　건우의 편지','윤하야, 나 캠핑장 그림 그렸어. 여기서도 누가 물에서 못 나오면 어떻게 말해야 할까? 다리 이름도 모르는데.')
journal(44,4,'처음 가 본 물가','솔숲 캠핑장 옆 빨간 다리 아래, 아이 한 명이 물에서 못 나와. 누구에게 뭐라고 할까?','종이 네 번째 칸에 네가 먼저 할 일과 위치를 알리는 말을 적어 봐. 이건 그림 속 상황이야. 실제로 전화를 걸지 않아.')
task('물에 들어가지 않고 안전한 곳에서 어른에게 크게 알리고 바로 119에 신고해. 종이에 누를 번호는 1, 1, 9야.',(t,v)=>{
 t.num??='';let send=t.num==='119';
 function digit(i){t.num+=i;if(t.num.length===3&&t.num!=='119'){t.num='';save();return miss('위급한 상황을 알릴 번호는 119야. 다시 눌러 봐.')}render()}
 if(!t.called)return work(44,'건우에게 보낼 답장','친구가 물에서 나오지 못해. 안전한 곳에서 제일 먼저 할 행동을 보여 줘.',board(img(44)),btn('어른에게 크게 도움 요청!',()=>{motion([192],()=>{t.called=true;render()},'도와주세요!',700)})+btn('내가 잡으러 간다',()=>miss('너까지 위험해질 수 있어. 물에 들어가지 말고 바로 도움을 불러.')))
 if(!send)return work(44,'“도와주세요! 아이가 물에 빠졌어요!”','곧바로 신고할 번호를 그림 전화에 눌러 봐. 실제로 연결되지 않아.','<div class="sheet keypad">'+taskArt(232+t.num.length,'그림 전화로 신고하기')+'<h2>'+t.num.padEnd(3,'＿')+'</h2>'+[1,2,3,4,5,6,7,8,9,'지움',0].map(x=>btn(x,()=>{if(x==='지움'){t.num=t.num.slice(0,-1);render()}else digit(x)})).join('')+'</div>','','어른을 기다리느라 신고를 늦추지 않아.')
 t.words??=[];let words=['빨간 다리 아래','세 명 같아요','솔숲 캠핑장 옆','물에서 못 나와요','이름 모를 다리예요','아이 한 명이'];let order=[2,0,5,3];
 work(44,'119　“어디에서 무슨 일이 일어났나요?”','직접 본 정보 네 가지를 골라. 장소와 상황 중 무엇부터 말해도 돼.',board(img(t.words.length===4?195:t.words.length===0?235:[2,0].includes(t.words.at(-1))?194:193)+'<span class="stamp">솔숲 캠핑장</span>'),t.words.length===4?btn('건우에게 답장 남기기',()=>{v.report=order.map(i=>words[i]).join(' ');win(v.report)},'go'):words.map((x,i)=>t.words.includes(i)?'':btn(x,()=>{if(!order.includes(i))return miss(i===1?'그림에선 아이 한 명이 위험하대. 수를 짐작해 늘리지 마.':'이름을 몰라도 괜찮아. 빨간 다리와 캠핑장처럼 찾기 쉬운 표시를 골라 봐.');t.words.push(i);render()})).join(''),order.filter(i=>t.words.includes(i)).map(i=>words[i]).join(' '))
})
say(44,'건우에게','실제로는 말 순서가 조금 달라도 돼. 안전한 곳에서 보이는 걸 알리고, 모르면 모른다고 해. 119의 질문을 듣고 안내를 따라.')
task('기록은 이 기기에 저장돼. 선생님께 네가 적은 네 칸과 마지막 답장을 보여 드려.',(t,v)=>{
 work(26,'우리 반은 스물여덟 명','마지막 필름　·　'+ends[v.end],'<div class="sheet"><div class="film">'+img(45)+'</div><h3>건우에게 보낸 답장</h3>물에 들어가지 않고 크게 도움을 청한 뒤 즉시 119에 신고해.<p>“'+esc(v.report)+'.”</p><h3>사진 밖에서 내가 한 일</h3>'+Object.keys(s.answers).map(i=>'<p>'+['','첫 추리','마지막 위치','친구에게','낯선 물가'][i]+'　'+esc(s.answers[i])+'</p>').join('')+'<p>첫 칸의 추리를 다시 읽어 봐. 다온이가 편지를 쓴 이유를 이제 알겠어?</p>'+btn('기록 내려받기',download)+btn('영화 다시 편집',()=>step('premiere'))+btn('첫 화면',home)+'</div>')
})
home()
