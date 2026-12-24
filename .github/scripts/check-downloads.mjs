// Run from the repository root: node .github/scripts/check-downloads.mjs
// Test the production release helpers and existing click/render entry points with a controlled network.
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const source = readFileSync('script.js', 'utf8');
const ctx = { window: {} };
vm.runInNewContext(readFileSync('apps.js', 'utf8'), ctx);
const apps = ctx.window.APPS;
const snapshot = Object.fromEntries(apps.map(a => {
  const v = a.id === 'xylos' ? '2.6.0' : '1.2.3';
  return [a.id, { v, date: '2026-01-01T00:00:00Z', size: 1024,
    file: a.asset.split('{v}').join(v), url: 'https://github.com/' + a.repo + '/releases/tag/v' + v, notes: '' }];
}));
const between = (start, end) => {
  const a = source.indexOf(start), b = source.indexOf(end, a);
  if (a < 0 || b < 0) throw new Error('Production test section missing: ' + start);
  return source.slice(a, b);
};
const harness = String.raw`
const assert=(ok,title)=>{if(!ok)throw new Error(title);checks++;};
let checks=0;
const APPS=apps;
const docNodes={};
const mockNode=(className='')=>({
  href:'', title:'', dataset:{}, attrs:{}, hidden:false, textContent:'',
  classList:{contains:(k)=>className===k, add(){},remove(){}},
  getClientRects(){return [1];}, closest(){return null;}, clicked:0, click(){this.clicked++;},
  parts:{}, querySelector(sel){return this.parts[sel];}, setAttribute(k,v){this.attrs[k]=v;}
});
let calls=0;
let clickListener=null;
const document={title:'',getElementById:()=>null,createElement:()=>mockNode(),body:{append(){}},addEventListener:(type,fn)=>{if(type==='click')clickListener=fn;}};
const window={};
const UI={pl:{download:'Pobierz',releases:'Zobacz wydanie',downloadApp:'Pobierz {app}',releasesApp:'Zobacz wydanie {app}'},en:{download:'Download',releases:'View release',downloadApp:'Download {app}',releasesApp:'View {app} release'}};
let lang='pl';
const t=k=>UI[lang][k] || k;
const esc=x=>String(x);
const tx=x=>typeof x==='object'?x[lang]:x;
const vplain=(app,x)=>tx(x);
const vhtml=(app,x)=>tx(x);
const ic=x=>x;
const fmtSize=x=>x;
const version=app=>'v'+(rel[app.id]?.v || app.fallbackVersion);
const accent=()=>'', vtName=()=>'', highlight=x=>x, pathOf=id=>'/'+id+'/', iconUrl=app=>'/'+app.icon, artwork=()=>'', newBadge=()=>'',earlyBadge=()=>'',dlIcon=()=>'';
const distributionLinks=()=>'',renderDistribution=()=>'',userOs=null, view={innerHTML:'',querySelector:()=>null};
const sel=x=>x;
const vnum=app=>rel[app.id]?.v||app.fallbackVersion;
const $$=(selector)=> {
  const match=selector.match(/^\[data-download="([^"]+)"\]$/);
  return match && docNodes[match[1]] ? [docNodes[match[1]]] : [];
};
const $=(selector)=>$$(selector)[0]||null;
const byId=id=>APPS.find(a=>a.id===id);
let timed=[],modalOpen=[],fetchMode='success',apiHold=null;
const openModal=(app,target)=>modalOpen.push({app,target});
const setTimeout=(fn)=>{timed.push(fn);return timed.length;};
const clearTimeout=()=>{};
const fetch=async (url)=>{
  if(url==='/releases.json') {
    if(fetchMode==='noMetadata')throw new Error('offline');
    return {ok:true,json:async()=>({apps:snapshot})};
  }
  if(url.includes('raw.githubusercontent.com')) throw new Error('offline');
  if(fetchMode==='noMetadata'||fetchMode==='apiFail')return{ok:false,status:429};
  if(apiHold)await apiHold;
  const app=APPS.find(a=>url.includes(a.repo+'/releases/latest'));
  const d=live[app.id];
  return {ok:true,json:async()=>d};
};
let spotIdx=0;
const live=Object.fromEntries(APPS.map(a=>[a.id,{tag_name:'v'+snapshot[a.id].v, html_url:snapshot[a.id].url,published_at:snapshot[a.id].date,body:snapshot[a.id].notes,assets:[{name:'wrong.exe',size:1},{name:snapshot[a.id].file,size:snapshot[a.id].size}]}]));
`;
const sections = [["  const rel = {};","  const fmtSize"],["  const cleanVersion","  /* ---------------- OS"],["  function spotlight()","  function spotGo"],["  function tile(app)","  // Nagłówek z"],["  function renderDetail","  /* Pasek pobierania"],["  let stickyObs","  function renderPrivacy"],["  document.addEventListener('click', (e) => {\n    const a = e.target.closest('[data-download]');","  /* ---------------- Init"],["  function fillMeta()","  // Wersja z tagu"],["  function downloadApp(id)","  window.SAT ="]].map(([a,b]) => between(a,b)).join('\n');
const assertions = String.raw`
const x=APPS.find(a=>a.id==='xylos');
function clearState(){for(const k of Object.keys(rel))delete rel[k];snapshotPromise=null;timed=[];modalOpen=[];}
for(const app of APPS){
 const expected='https://github.com/'+app.repo+'/releases/latest';
 assert(downloadTarget(app).href===expected && downloadTarget(app).file===null,'unresolved '+app.id);
 assert(tile(app).includes(expected) && tile(app).includes('Zobacz wydanie'),'tile fallback '+app.id);
 renderDetail(app);assert(view.innerHTML.includes(expected)&&view.innerHTML.includes('data-dl-installer hidden'),'detail fallback '+app.id);
 const d=snapshot[app.id], tag=d.url.split('/tag/')[1];
 const valid='https://github.com/'+app.repo+'/releases/download/'+encodeURIComponent(tag)+'/'+encodeURIComponent(d.file);
 const got=downloadTarget(app,d);assert(got.href===valid&&got.file===d.file,'snapshot '+app.id);
 assert(downloadTarget(app,{...d,file:'wrong.exe'}).href===d.url,'wrong asset');
 assert(downloadTarget(app,{...d,url:'https://evil.invalid/releases/tag/'+tag}).href===expected,'cross-site');
 assert(downloadTarget(app,{...d,url:'https://github.com/'+app.repo+'/releases/tag/%2e%2e'}).href===expected,'traversal');
 assert(downloadTarget(app,{...d,v:'9.9.9'}).file===null,'version and tag mismatch');
 assert(pickAsset([{name:'wrong.exe'},{name:d.file}],expectedAsset(app,d.v)).name===d.file,'API expected asset wins');
 assert(pickAsset([{name:'wrong.exe'}],expectedAsset(app,d.v))===null,'no guess');
 assert(pickAsset([null,{name:d.file.toUpperCase()}],expectedAsset(app,d.v)).name===d.file.toUpperCase(),'case insensitive exact');
}
assert(spotlight().includes('Zobacz wydanie')&&spotlight().includes('/releases/latest'),'spotlight fallback');
const el=mockNode('tile__dl');for(const selector of ['[data-dl-label]','.ic-dl use','[data-dl-installer]','[data-dl-release]'])el.parts[selector]=mockNode();
docNodes[x.id]=el;fillMeta();assert(el.dataset.directDownload==='false'&&el.parts['[data-dl-installer]'].hidden&&el.attrs['aria-label'].includes('Zobacz'),'decorate initial');
const ev=(extra={})=>({target:{closest:()=>el},button:0,...extra});
el.dataset.download=x.id;clickListener(ev());assert(timed.length===0,'fallback cannot show fake modal');
lang='en';decorateDownload(el,x);assert(el.attrs['aria-label'].includes('View'),'English fallback');
rel[x.id]=snapshot[x.id];fillMeta();
assert(el.dataset.directDownload==='true'&&!el.parts['[data-dl-installer]'].hidden&&el.attrs['aria-label'].includes('Download'),'decorate direct');
clickListener(ev({ctrlKey:true}));assert(timed.length===0,'modified clicks no modal');
downloadApp(x.id);assert(el.clicked===1,'Ctrl+K uses actual selector and click');
const target=downloadTarget(x);clickListener(ev());assert(timed.length===2,'click schedules direct feedback');
rel[x.id]={...snapshot[x.id],file:'wrong.exe'};timed.forEach(fn=>fn());
assert(modalOpen[0].target.href===target.href&&modalOpen[0].target.file===target.file,'modal captures clicked asset');
clearState();fetchMode='noMetadata';await Promise.all([seedSnapshot(),...APPS.map(loadRelease)]);
assert(APPS.every(a=>downloadTarget(a).file===null),'total offline keeps release pages');
clearState();fetchMode='apiFail';await Promise.all([seedSnapshot(),...APPS.map(loadRelease)]);
assert(APPS.every(a=>downloadTarget(a).file===snapshot[a.id].file),'rate-limit snapshot fallback');
clearState();fetchMode='success';let release;apiHold=new Promise(r=>release=r);
const jobs=APPS.map(loadRelease);await seedSnapshot();
assert(APPS.every(a=>downloadTarget(a).file===snapshot[a.id].file),'snapshot usable during slow API');
live.xylos={...live.xylos,tag_name:'v2.7.0',html_url:'https://github.com/Aropatx/xylos/releases/tag/v2.7.0',assets:[{name:'wrong.exe'},{name:'Xylos_2.7.0_x64-setup.exe',size:10}]};release();await Promise.all(jobs);apiHold=null;
assert(downloadTarget(x).href.endsWith('/download/v2.7.0/Xylos_2.7.0_x64-setup.exe'),'live supersedes cache');
clearState();live.xylos={...live.xylos,tag_name:'v2.6.0',html_url:snapshot.xylos.url,assets:[{name:'wrong.exe'}]};await Promise.all([seedSnapshot(),loadRelease(x)]);
assert(downloadTarget(x).href===snapshot.xylos.url&&downloadTarget(x).file===null,'missing asset in live does not use stale snapshot file');
clearState();rel[x.id]=snapshot[x.id];lang='pl';assert(tile(x).includes('/download/v2.6.0/Xylos_2.6.0_x64-setup.exe'),'tile resolved');
renderDetail(x);assert(view.innerHTML.includes('/download/v2.6.0/Xylos_2.6.0_x64-setup.exe')&&view.innerHTML.includes('data-dl-release hidden'),'detail resolved');
assert(spotlight().includes('/download/v2.6.0/Xylos_2.6.0_x64-setup.exe'),'spotlight resolved');
return checks;
`;
const count = await new Function('apps', 'snapshot', 'return (async()=>{' + harness + sections + assertions + '})()')(apps,snapshot);
console.log(count + ' release/download regression assertions passed.');
