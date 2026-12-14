'use strict';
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
async function request(body) {
  const res=await fetch('/api/media',{method:'POST',headers:{
    'Content-Type':'application/json',Authorization:'Bearer '+key},body:JSON.stringify(body)});
  const result=await res.json();
  if(!res.ok) throw Error(result.error || 'Unable to save. Please try again.');
  return result;
}
function row(item={visible:true}) {
  const node=get('row').content.firstElementChild.cloneNode(true);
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
  try {render(await request({action:'open'}));}
  catch(err){key='';notice(err.message);}
};
get('save').onclick=async()=>{
  if(mode.value==='manual' && !get('url').value.trim())return notice('Add the public broadcast URL.');
  for(const input of list.querySelectorAll('input')) if(!input.reportValidity())return;
  const sermons=Array.from(list.children,n=>({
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
fetch('/api/media').then(r=>r.json()).then(data=>{
  if(!data.ready && !key)notice('Staff access is awaiting setup by the site owner.');
}).catch(()=>notice('Could not check staff access. Try signing in.'));
