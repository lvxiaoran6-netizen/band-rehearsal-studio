// 可搜索的本机曲库、MusicXML 分声部导入和与弱点对应的课堂谱。
function renderLibrary(){
  const q=$('#songSearch').value.trim().toLowerCase(),source=$('#songSource').value;
  const found=songs.filter(s=>{
    if(source==='built-in'&&s.source==='imported')return false;
    if(source==='imported'&&s.source!=='imported')return false;
    const hay=[s.title,s.notes,...Object.values(s.partNames||{}),...s.sections.flatMap(x=>[x.name,x.cue,...Object.values(x.parts||{})])].join(' ').toLowerCase();
    return hay.includes(q);
  });
  $('#songCount').textContent=`找到 ${found.length} 首 · 曲库共 ${songs.length} 首`;
  const box=$('#songResults');box.replaceChildren();
  if(!found.length){const p=document.createElement('p');p.className='panel';p.textContent='没有匹配曲目。可换关键词，或到“总谱导入”加入 MusicXML。';box.append(p);return}
  found.forEach(s=>{
    const card=document.createElement('article');card.className='panel song-card';
    const head=document.createElement('div');head.className='song-card-head';
    const h=document.createElement('h2');h.textContent=s.title;head.append(h);
    const badge=document.createElement('span');badge.className='pill';badge.textContent=s.source==='imported'?'已导入':'内置';head.append(badge);card.append(head);
    const meta=document.createElement('p');meta.className='song-meta';meta.textContent=`${s.bpm} BPM · ${s.meter}/4 · ${s.sections.reduce((n,x)=>n+Number(x.bars||1),0)} 小节 · ${s.sections.length} 段`;
    card.append(meta);
    const note=document.createElement('p');note.textContent=s.notes||'暂无排练备注';card.append(note);
    const parts=document.createElement('p');parts.className='song-parts';parts.textContent='声部：'+(s.partNames?Object.values(s.partNames).join('、'):'鼓、贝斯、吉他、键盘、主唱');card.append(parts);
    const actions=document.createElement('div');actions.className='actions';
    const open=document.createElement('button');open.className='accent';open.textContent='打开分声部谱';open.onclick=()=>{setSong(s);if(s.partNames){role=Object.keys(s.partNames)[0];refreshRoles();renderRehearsal()}$$('.tabs button').find(x=>x.dataset.tab==='rehearsal').click();status(`已打开 ${s.title}`)};actions.append(open);
    const edit=document.createElement('button');edit.textContent='查看与编辑';edit.onclick=()=>{setSong(s);$('.editor-details').open=true;$('.editor-details').scrollIntoView({behavior:'smooth'});status(`正在查看 ${s.title}`)};actions.append(edit);
    card.append(actions);box.append(card);
  });
}
$('#songSearch').addEventListener('input',renderLibrary);
$('#songSource').addEventListener('change',renderLibrary);
const saveSongAction=$('#saveSong').onclick;$('#saveSong').onclick=()=>{saveSongAction();renderLibrary()};
renderLibrary();

const paths=[
  ['吉他 · 入门','四拍下扫 → Em/G 换和弦 → 八分上下扫','先把右手的时间尺练稳，再练左手转换。'],
  ['吉他 · 进阶','空拍扫弦 → 分解和弦 → 切分','右手不停摆，和弦变化不改变节拍。'],
  ['架子鼓 · 入门','握棒回弹 → 单击/双击 → 底鼓军鼓','先有均匀手序，再叠加手脚。'],
  ['架子鼓 · 合奏','八分踩镲 → 休止进场 → 过门回一拍','把踩镲当时间尺，过门后准确回到第 1 拍。']
];
const pathBox=$('#learningPaths');paths.forEach(([title,route,idea])=>{
  const card=document.createElement('article');card.className='panel path-card';
  const h=document.createElement('h2');h.textContent=title;const line=document.createElement('strong');line.textContent=route;const p=document.createElement('p');p.textContent=idea;
  card.append(h,line,p);pathBox.append(card);
});

const issueLessons={timing:[13,17],hands:[13,14,20],grip:[13,14],entry:[18,19],coord:[15,16,17]};
function renderPracticeScores(){
  const box=$('#practiceScores');box.replaceChildren();
  const h=document.createElement('h3');h.textContent='对照练习谱';box.append(h);
  issueLessons[issue].forEach((id,index)=>{
    const l=lessons.find(x=>x.id===id);if(!l)return;
    const card=document.createElement('article');card.className='practice-score';
    const title=document.createElement('strong');title.textContent=`${index+1}. ${l.title} · ${l.bpm} BPM`;
    const pre=document.createElement('pre');pre.textContent=l.score;
    const note=document.createElement('p');note.textContent=`重点：${l.explain}`;
    const goal=document.createElement('p');goal.textContent=`达标：${l.goal}`;
    const button=document.createElement('button');button.textContent='在教材中打开完整练习';button.onclick=()=>{selectedLesson=l.id;$('#lessonInstrument').value='drums';$('#lessonLevel').value='all';$('#lessonSearch').value='';renderLessons();$$('.tabs button').find(x=>x.dataset.tab==='textbook').click();$('#lessonDetail').scrollIntoView({behavior:'smooth'})};
    card.append(title,pre,note,goal,button);box.append(card);
  });
}
const oldRenderPlan=renderPlan;renderPlan=function(){oldRenderPlan();renderPracticeScores()};renderPlan();

function direct(parent,tag){return [...parent.children].find(x=>x.localName===tag)||null}
function value(parent,tag){return direct(parent,tag)?.textContent?.trim()||''}
function xmlPartMeasures(part){
  let divisions=1;
  return [...part.children].filter(x=>x.localName==='measure').map((measure,index)=>{
    let position=0,lastPosition=0;const events=[];
    for(const node of measure.children){
      if(node.localName==='attributes'){const n=Number(value(node,'divisions'));if(n>0)divisions=n}
      if(node.localName==='backup'){position-=Number(value(node,'duration'))||0;continue}
      if(node.localName==='forward'){position+=Number(value(node,'duration'))||0;continue}
      if(node.localName!=='note')continue;
      const chord=!!direct(node,'chord'),rest=!!direct(node,'rest'),duration=Number(value(node,'duration'))||0;
      const at=chord?lastPosition:position;
      const beat=1+at/divisions;
      const beatText=Number.isInteger(beat)?String(beat):beat.toFixed(2).replace(/0+$/,'').replace(/\.$/,'');
      const pitch=direct(node,'pitch'),unpitched=direct(node,'unpitched');
      let label='休止';
      if(pitch)label=`${value(pitch,'step')}${{1:'#',2:'##','-1':'♭','-2':'♭♭'}[value(pitch,'alter')]||''}${value(pitch,'octave')}`;
      else if(unpitched)label=`打击乐 ${value(unpitched,'display-step')}${value(unpitched,'display-octave')}`;
      const type=({whole:'全音符',half:'二分音符',quarter:'四分音符',eighth:'八分音符','16th':'十六分音符','32nd':'三十二分音符'})[value(node,'type')]||`${(duration/divisions).toFixed(2)} 拍`;
      if(direct(node,'dot'))label+='·';
      events.push({at,text:`${beatText}拍 ${label} ${type}`});
      if(!chord){lastPosition=position;position+=duration}
    }
    const number=measure.getAttribute('number')||String(index+1);
    return `| ${number} | ${events.sort((a,b)=>a.at-b.at).map(x=>x.text).join('  ·  ')||'全小节休止'}`;
  });
}
function parseMusicXML(textContent,fallbackName){
  const xml=new DOMParser().parseFromString(textContent,'application/xml');
  if(xml.querySelector('parsererror'))throw Error('XML 格式有误');
  const score=xml.documentElement;if(score.localName!=='score-partwise')throw Error('目前支持 score-partwise MusicXML；请从制谱软件按此格式重新导出');
  const list=direct(score,'part-list');const names={};
  if(list)for(const item of list.children){if(item.localName==='score-part')names[item.getAttribute('id')]=value(item,'part-name')||item.getAttribute('id')}
  const parts=[...score.children].filter(x=>x.localName==='part');if(!parts.length)throw Error('总谱里没有声部');
  const measures=parts.map(p=>xmlPartMeasures(p));const count=Math.max(...measures.map(x=>x.length));if(!count)throw Error('总谱里没有小节');
  const partNames={};parts.forEach((p,i)=>partNames['xml-'+i]=names[p.getAttribute('id')]||`声部 ${i+1}`);
  const first=parts[0].querySelector('measure'),time=first?.querySelector('time'),meter=Number(value(time||first,'beats'))||4;
  const sound=score.querySelector('sound[tempo]'),bpm=clamp(Math.round(Number(sound?.getAttribute('tempo'))||90),40,240);
  const title=value(direct(score,'work')||score,'work-title')||value(score,'movement-title')||fallbackName.replace(/\.(musicxml|xml)$/i,'');
  const sections=[];for(let start=0;start<count;start+=4){
    const end=Math.min(start+4,count),scoreParts={};
    parts.forEach((p,i)=>scoreParts['xml-'+i]=measures[i].slice(start,end).join('\n')||'此段休止');
    sections.push({name:`第 ${start+1}–${end} 小节`,bars:end-start,cue:`原总谱小节 ${start+1}–${end}；按声部查看，导入后请核对拍号、速度、反复与跳房子记号。`,parts:scoreParts});
  }
  return {id:crypto.randomUUID(),title,bpm,meter,source:'imported',notes:`MusicXML 自动识别：${parts.length} 个声部、${count} 小节。请核对反复、移调乐器、鼓谱及演奏法。`,partNames,sections};
}
$('#scoreFile').onchange=async e=>{
  const file=e.target.files[0];if(!file)return;
  try{
    if(file.size>12*1024*1024)throw Error('文件超过 12 MB，请导出精简的 MusicXML');
    const raw=await file.text(),parsed=parseMusicXML(raw,file.name);
    const persisted=await saveScoreXML(parsed.id,raw);
    songs.push(parsed);saveLocal();setSong(parsed);role=Object.keys(parsed.partNames)[0];refreshRoles();renderRehearsal();renderLibrary();
    $('#importResult').textContent=`已识别《${parsed.title}》：${Object.keys(parsed.partNames).length} 个声部、${totalBars()} 小节，已加入本机曲库。${persisted?'原始五线谱已保存，可在排练台打开。':'原始五线谱仅本次打开有效，请保留源文件。'}`;
    const box=$('#importParts');box.replaceChildren();
    Object.values(parsed.partNames).forEach(name=>{const span=document.createElement('span');span.className='pill';span.textContent=name;box.append(span)});
    const open=document.createElement('button');open.className='accent';open.textContent='到排练台看声部谱';open.onclick=()=>$$('.tabs button').find(x=>x.dataset.tab==='rehearsal').click();box.append(open);
    status('MusicXML 分声部导入完成');
  }catch(err){$('#importResult').textContent='导入失败：'+err.message;status('总谱导入失败')}
  e.target.value='';
};

const scoreXmlCache=new Map();
function scoreDb(){return new Promise((resolve,reject)=>{if(!('indexedDB'in window)){reject(Error('IndexedDB 不可用'));return}const request=indexedDB.open('bandScoreFiles',1);request.onupgradeneeded=()=>request.result.createObjectStore('scores');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)})}
async function saveScoreXML(id,raw){scoreXmlCache.set(id,raw);try{const db=await scoreDb();await new Promise((resolve,reject)=>{const tx=db.transaction('scores','readwrite');tx.objectStore('scores').put(raw,id);tx.oncomplete=resolve;tx.onerror=()=>reject(tx.error)});db.close();return true}catch{return false}}
async function loadScoreXML(id){if(scoreXmlCache.has(id))return scoreXmlCache.get(id);try{const db=await scoreDb();const result=await new Promise((resolve,reject)=>{const tx=db.transaction('scores','readonly');const request=tx.objectStore('scores').get(id);request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error)});db.close();return result||null}catch{return null}}
const baseRenderRehearsal=renderRehearsal;renderRehearsal=function(){baseRenderRehearsal();$('#openNotation').hidden=!song.partNames||!role.startsWith('xml-')};renderRehearsal();
$('#closeNotation').onclick=()=>{$('#notationPanel').hidden=true;$('#notation').replaceChildren()};
$('#openNotation').onclick=async()=>{
  const panel=$('#notationPanel');panel.hidden=false;$('#notationMessage').textContent='正在读取五线谱…';$('#notation').replaceChildren();panel.scrollIntoView({behavior:'smooth'});
  try{
    const raw=await loadScoreXML(song.id);if(!raw)throw Error('未找到原始 MusicXML。请再次导入源文件。');
    const xml=new DOMParser().parseFromString(raw,'application/xml');
    const root=xml.documentElement,parts=[...root.children].filter(x=>x.localName==='part');const index=Number(role.slice(4));if(!Number.isInteger(index)||!parts[index])throw Error('请先选择一个总谱声部');
    const partId=parts[index].getAttribute('id');parts.forEach((p,i)=>{if(i!==index)p.remove()});
    const list=direct(root,'part-list');if(list)[...list.children].forEach(x=>{if(x.localName==='score-part'&&x.getAttribute('id')!==partId)x.remove()});
    if(xml.doctype)xml.doctype.remove();
    const xmlText=new XMLSerializer().serializeToString(xml);
    $('#notationTitle').textContent=`${song.title} · ${song.partNames[role]}五线谱`;
    if(!window.opensheetmusicdisplay?.OpenSheetMusicDisplay)throw Error('谱面渲染组件未加载');
    const osmd=new opensheetmusicdisplay.OpenSheetMusicDisplay('notation',{autoResize:true,backend:'svg',drawingParameters:'compact'});
    await osmd.load(xmlText);osmd.render();$('#notationMessage').textContent='原始总谱声部视图。请与教师校对反复、移调和演奏标记。';
  }catch(err){$('#notationMessage').textContent='五线谱显示失败：'+err.message}
};
