'use strict';
const pastor=document.body.classList.contains('pastor');
const get = id => document.getElementById(id);
let key='', version, dirty=false;
const mode=get('mode'), list=get('list'), editor=get('editor');
const notice = text => get('notice').textContent=text;
function change(value=true) {
  dirty=value;
  get('dirty').textContent=value?'Unpublished changes':'';
  get('manual').hidden=mode.value!=='manual';
  notice('');
}
editor.oninput=()=>change();
window.onbeforeunload=e=>{if(dirty){e.preventDefault();e.returnValue=true;}};
get('logout').onclick=()=>{
  if(dirty && !confirm('Discard unpublished changes?'))return;
  key='';dirty=false;location.reload();
};
window.addEventListener('pageshow',e=>{if(e.persisted)location.reload();});
async function request(body,endpoint="/api/media") {
  const res=await fetch(endpoint,{method:'POST',headers:{
    'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)});
  const result=await res.json();
  if(!res.ok) throw Error(result.error || 'Unable to save. Please try again.');
  return result;
}
function row(item={visible:true}) {
  const node=get('row').content.firstElementChild.cloneNode(true);
  photo(node.querySelector('.thumbnail'),'Thumbnail',item.image);
  node.querySelector('.title').value=item.title||'';
  node.querySelector('.date').value=item.date||'';
  node.querySelector('.recording').value=item.url||'';
  node.querySelector('.visible').checked=item.visible;
  node.querySelector('.remove').onclick=()=>{
    if(confirm('Remove this listing when you publish?')) {node.remove();change();}
  };
  return node;
}
get('add').onclick=()=>{
  list.prepend(row());list.querySelector('input').focus();change();
};
function render(state) {
  version=state.version;
  mode.value=state.mode;
  get('url').value=state.url;
  get('restart').checked=false;
  get('expiry').textContent=state.until?'Featured until '+new Date(state.until).toLocaleString()+' (your time).':'A new broadcast will be featured for four hours.';
  list.replaceChildren(...state.sermons.map(row));
  editor.hidden=get('logout').hidden=false;
  get('login').hidden=true;
  change(false);
}
get('login').onsubmit=async e=>{
  e.preventDefault();
  key=get('key').value.trim();
  get('key').value='';
  try {
    const {role,content}=await church(pastor?'pastor':'open');
    if(role==='admin'&&!pastor)throw Error('Please sign in at /pastor/ with the pastor’s key.');
    if(role!=='care') {
      render(await request({action:'open'}));
      buildSite(content);
    }
    get('login').hidden=true;
    get('tools').hidden=get('logout').hidden=false;
    get('role').textContent=({media:'Media editor',admin:'Administrator',care:'Pastoral care'})[role];
    const allowed={media:['editor','site'],admin:['overview','editor','site','care','staff'],care:['care']}[role];
    document.querySelectorAll('[data-pane]').forEach(b=>b.hidden=!allowed.includes(b.dataset.pane));
    if(location.hash==='#portraits' && allowed.includes('site')){
      switchTo('site');
      get('portraits').scrollIntoView({block:'center'});
    }else switchTo(allowed[0]);
  }
  catch(err){key='';notice(err.message);}
};
get('save').onclick=async()=>{
  if(mode.value==='manual' && !get('url').value.trim())return notice('Add the public broadcast URL.');
  for(const input of list.querySelectorAll('input')) if(!input.reportValidity())return;
  const sermons=Array.from(list.children,n=>({
    image:n.querySelector('.thumbnail').dataset.image||'',
    title:n.querySelector('.title').value,date:n.querySelector('.date').value,
    url:n.querySelector('.recording').value.trim(),visible:n.querySelector('.visible').checked
  }));
  if(!confirm('Publish these livestream and sermon changes to the public website?'))return;
  editor.inert=true;
  try {
    render(await request({action:'save',version,sermons,mode:mode.value,url:get('url').value.trim(),restart:get('restart').checked}));
    notice('Published. Allow up to two minutes for the livestream to update.');
  } catch(err){notice(err.message);}
  finally{editor.inert=false;}
};
fetch(pastor?'/api/church':'/api/media').then(r=>r.json()).then(data=>{
  if(pastor){if(!data.inbox&&!key)notice('Pastor access is awaiting activation by the site owner.');return;}
  if(!data.ready && !key)notice('Staff access is awaiting setup by the site owner.');
}).catch(()=>notice('Could not check staff access. Try signing in.'));
const church=(action,fields={})=>request({action,...fields},'/api/church');
const el=(tag,text='')=>{const e=document.createElement(tag);e.textContent=text;return e;};
function actionButton(title,handler){
  const b=el('button',title);
  b.onclick=handler;
  return b;
}
function switchTo(id,refresh=true){
  if(dirty)return notice('Publish your changes or reload to discard them before switching sections.');
  document.querySelectorAll('[data-pane]').forEach(b=>{
    const active=b.dataset.pane===id;
    get(b.dataset.pane).hidden=!active;
    b.classList.toggle('selected',active);
  });
  get('secret').textContent='';
  notice('');
  if(id==='overview')overview();
  if(id==='site')loadPhotos();
  if(id==='care'&&refresh)inbox();
  if(id==='staff')people();
}
document.querySelectorAll('[data-pane]').forEach(b=>b.onclick=()=>switchTo(b.dataset.pane));
function photo(box,label,id=''){
  box.dataset.image=id;
  const input=el('input'),wrapper=el('label',label),preview=el('img');
  input.type='file';input.accept='image/jpeg,image/png,image/webp';
  preview.alt='';preview.hidden=true;
  function update(){
    const value=box.dataset.image;
    preview.hidden=!value;
    if(value.length===64)preview.src='/api/photo?id='+value;else preview.hidden=true;
  }
  box.choose=value=>{box.dataset.image=value;update();change();
    get('photoStatus').textContent='Photo selected. Click Publish website updates to make it public.';};
  preview.onerror=()=>{preview.hidden=true;notice('Could not load the saved image.');};
  update();
  input.onchange=async()=>{
    if(!input.files.length)return;
    const file=input.files[0];
    document.body.inert=true;
    try{
      if(file.size>15000000)throw Error('Select a photo under 15 MB.');
      const bitmap=await createImageBitmap(file);
      const canvas=el('canvas');
      const scale=Math.min(1,1400/Math.max(bitmap.width,bitmap.height));
      canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);
      canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);
      bitmap.close();
      const {id}=await church('photo',{photo:canvas.toDataURL('image/jpeg',0.86)});
      box.choose(id);
      if(!get('site').hidden)loadPhotos();
      notice('Uploaded. Publish changes to show this photo on the website.');
    }catch(err){notice(err.message);}
    finally{input.value='';document.body.inert=false;}
  };
  wrapper.append(input);
  box.append(wrapper,preview,actionButton('Clear photo',()=>{box.dataset.image='';update();change();}));
}
const types={events:'Events',devotionals:'Devotionals',testimonies:'Approved testimonies',gallery:'Gallery'};
let siteVersion;
function entry(type,item={}){
  const field=el('fieldset');
  function add(name,label,kind='text'){
    const node=el(kind==='textarea'?'textarea':'input');
    node.className=name;if(kind!=='textarea')node.type=kind;node.value=item[name]||'';
    node.maxLength=kind==='textarea'?2500:160;
    const box=el('label',label);box.append(node);field.append(box);
  }
  add('title',type==='testimonies'?'Approved name or initials':'Title');
  if(type==='events')add('date','Date and time in Uyo','datetime-local');
  if(type==='devotionals')add('date','Reading date','date');
  add('text','Text','textarea');
  if(['gallery','events'].includes(type)){
    const box=el('div');box.className='pic';photo(box,type==='events'?'Event flyer':'Photo',item.image);
    field.append(box);
  }
  field.append(actionButton('Remove',()=>{field.remove();change();}));
  return field;
}
function buildSite(data){
  siteVersion=data.version;
  get('announcement').value=data.announcement;
  get('portraits').replaceChildren();
  ['Rev. Prince','Dr Mrs Evelyn','Together'].forEach((name,i)=>{
    const box=el('div');photo(box,name,data.portraits?.[i]||['prince','evelyn','together'][i]);get('portraits').append(box);
  });
  get('collections').replaceChildren();
  for(const [type,title] of Object.entries(types)){
    const section=el('section'),rows=el('div');rows.id=type;
    rows.append(...data[type].map(item=>entry(type,item)));
    section.append(el('h2',title),actionButton('+ Add entry',()=>{rows.prepend(entry(type));change();}),rows);
    get('collections').append(section);
  }
}
get('site').oninput=()=>change();
get('publish').onclick=async()=>{
  if(!confirm('Publish website updates? Only publish approved photos and testimonies.'))return;
  const data={version:siteVersion,announcement:get('announcement').value,
    portraits:Array.from(get('portraits').children,n=>n.dataset.image)};
  for(const type in types)data[type]=Array.from(get(type).children,n=>({
    title:n.querySelector('.title').value,text:n.querySelector('.text').value,
    date:n.querySelector('.date')?.value,image:n.querySelector('.pic')?.dataset.image
  }));
  get('site').inert=true;
  try{
    const saved=await church('publish',{data});
    const check=await fetch('/api/church?published='+saved.version,{cache:'no-store'}).then(r=>r.json());
    if(check.version!==saved.version || data.portraits.some((id,i)=>id && id!==check.portraits?.[i])){
      throw Error('Could not verify the public photos. Reload the dashboard to check the saved version.');
    }
    buildSite(saved);change(false);
    get('photoStatus').textContent='Published. Open the pastors page to check your changes.';
    const a=el('a',' View pastors ↗');a.href='/pastors/';a.target='_blank';a.rel='noopener';
    get('photoStatus').append(a);
    notice('Website updated.');
  }
  catch(err){notice(err.message);}
  finally{get('site').inert=false;}
};
let messages=[], offset=0, loading=false;
const statuses=['New','Read','Follow up','Completed'];
function showMessages(){
  const query=get('query').value.toLowerCase().trim();
  const topic=get('topic').value, progress=get('progress').value;
  const selected=messages.filter(m=>(!topic||m.type===topic)&&(!progress||m.status===progress)&&
    [m.name,m.contact,m.message].join(' ').toLowerCase().includes(query));
  get('count').textContent=' · '+selected.length+' of '+messages.length+' loaded';
  get('notes').replaceChildren(...selected.map(m=>{
    const row=el('article'), title=el('strong',m.name||'Anonymous');
    row.id='note-'+m.id;
    const meta=el('p',m.type+' · '+stamp(m.time));
    const text=el('p',m.message);
    const contact=el('p',m.contact||'No contact details provided');
    const address=m.contact.trim();
    if(/^[\w.+-]+@[\w.-]+\.[a-z]+$/i.test(address)||/^\+?[\d ()-]{7,22}$/.test(address)){
      const reply=el('a',address.includes('@')?'Email':'Call');
      reply.href=address.includes('@')?'mailto:'+address:'tel:'+address.replace(/[ ()-]/g,'');
      contact.append(' · ',reply);
    }
    const status=el('select');
    status.setAttribute('aria-label','Progress for '+title.textContent);
    for(const value of statuses)status.append(el('option',value));
    status.value=m.status;
    status.onchange=async()=>{
      status.disabled=true;
      try{
        await church('status',{id:m.id,status:status.value});
        m.status=status.value;showMessages();
      }catch(err){status.value=m.status;notice(err.message);}
      finally{status.disabled=false;}
    };
    row.append(meta,title,text,contact,status,actionButton('Delete permanently',async()=>{
      if(!confirm('Permanently delete this request?'))return;
      try{await church('remove',{id:m.id});await inbox();}catch(err){notice(err.message);}
    }));

    return row;
  }));
  if(!selected.length)get('notes').textContent=messages.length?'No matching requests.':'Your inbox is empty.';
  if(!pastor)return;
  const suffix=get('older').hidden?'':'+';
  for(const [id,test] of [['newCount',m=>m.status==='New'],['prayerCount',m=>m.type==='Prayer'],['followCount',m=>m.status==='Follow up']]){
    get(id).textContent=messages.filter(test).length+suffix;
  }
  get('recent').replaceChildren(...messages.slice(0,4).map(m=>actionButton(
    m.type+' · '+(m.name||'Anonymous')+' · '+m.status+' · '+stamp(m.time),()=>openInbox('',m.id))));
  if(!messages.length)get('recent').textContent='No requests yet.';
}
function stamp(time){
  return new Date(time).toLocaleString('en-GB',{timeZone:'Africa/Lagos',dateStyle:'medium',timeStyle:'short'})+' WAT';
}
async function inbox(append=false){
  if(loading)return;
  loading=true;
  try{
    const page=await church('inbox',{paged:true,offset:append?offset:0});
    if(!append){messages=[];offset=0;}
    offset+=50;
    for(const item of page.items)if(!messages.some(m=>m.id===item.id))messages.push({status:'New',...item});
    get('older').hidden=!page.more;
    showMessages();
  }catch(err){notice(err.message);}
  finally{loading=false;}
}
get('reload').onclick=()=>inbox();
get('older').onclick=()=>inbox(true);
for(const id of ['query','topic','progress'])get(id).oninput=showMessages;
function openInbox(filter,id){
  get('topic').value=filter==='Prayer'?filter:'';
  get('progress').value=statuses.includes(filter)?filter:'';
  get('query').value='';
  switchTo('care',false);
  if(id){
    showMessages();
    get('note-'+id)?.scrollIntoView({block:'center'});
    return;
  }
  showMessages();
}
function overview(){
  get('officeDate').textContent=new Date().toLocaleDateString('en-GB',{timeZone:'Africa/Lagos',dateStyle:'full'});
  const upcoming=Array.from(get('events').children).map(row=>({
    title:row.querySelector('.title').value,date:new Date(row.querySelector('.date').value+':00+01:00')
  })).filter(e=>e.date.getTime()>=Date.now()).sort((a,b)=>a.date-b.date);
  get('calendar').replaceChildren(...upcoming.map(e=>el('p',e.title+' · '+stamp(e.date))));
  if(!upcoming.length)get('calendar').textContent='No upcoming events scheduled.';
  get('summary').textContent=mode.selectedOptions[0].textContent+' · '+list.querySelectorAll('.visible:checked').length+' listed sermons · '+get('devotionals').children.length+' devotionals · '+get('testimonies').children.length+' testimonies';
  inbox();
}
if(pastor){
  get('activities').onclick=()=>switchTo('site');
  get('broadcast').onclick=()=>switchTo('editor');
  get('allNotes').onclick=()=>openInbox('');
  document.querySelectorAll('[data-filter]').forEach(b=>b.onclick=()=>openInbox(b.dataset.filter));
  setInterval(()=>{if(key&&!document.hidden&&!get('overview').hidden)inbox();},60000);
}
async function people(){
  try{
    get('people').replaceChildren(...(await church('staff')).map(person=>{
      const row=el('article',person.name+' · '+person.role+' ');
      row.append(actionButton('Revoke access',async()=>{
        if(!confirm('Revoke this key?'))return;
        try{await church('revoke',{id:person.id});get('secret').textContent='';people();}catch(err){notice(err.message);}
      }));
      return row;
    }));
  }catch(err){notice(err.message);}
}
get('invite').onclick=async()=>{
  try{
    const result=await church('invite',{name:get('person').value,role:get('permission').value});
    get('secret').textContent='Save this key privately now. It is shown once. '+result.key;
    get('person').value='';people();
  }catch(err){notice(err.message);}
};

get('publishHere').onclick=()=>get('publish').click();
async function loadPhotos(cursor='0'){
  const gallery=get('uploads');
  if(cursor==='0')gallery.replaceChildren();
  get('more').hidden=true;
  try{
    const {ids,next}=await church('photos',{cursor});
    for(const id of ids){
      const card=el('div'),img=el('img');
      img.src='/api/photo?id='+id;img.loading='lazy';img.alt='Uploaded photo';
      card.append(img);
      ['Rev. Prince','Dr Mrs Evelyn','Together'].forEach((name,i)=>{
        card.append(actionButton(name,()=>{
          get('portraits').children[i].choose(id);
          get('portraits').scrollIntoView({block:'center'});
        }));
      });
      gallery.append(card);
    }
    get('more').hidden=next==='0';
    get('more').onclick=()=>loadPhotos(next);
    if(!gallery.children.length&&next==='0')gallery.textContent='No saved photos found. Use the photo fields above.';
  }catch{if(!gallery.children.length)gallery.textContent='Could not load saved photos. Try opening Website again.';}
}

// Do not leave private requests on an unattended shared computer.
let lastAction=Date.now();
for(const event of ['keydown','pointerdown','scroll'])document.addEventListener(event,()=>lastAction=Date.now(),{passive:true});
setInterval(()=>{
  if(key && !get('tools').hidden && Date.now()-lastAction>=15*60*1000){
    key='';dirty=false;document.body.replaceChildren();location.reload();
  }
},15000);
