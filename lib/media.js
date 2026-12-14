const {timingSafeEqual,createHash} = require('node:crypto');
const env = process.env;
const endpoint = env.KV_REST_API_URL || env.UPSTASH_REDIS_REST_URL;
const token = env.KV_REST_API_TOKEN || env.UPSTASH_REDIS_REST_TOKEN;
const keys = (env.MEDIA_TEAM_KEYS || '').split(',').map(k=>k.trim()).filter(k=>/^[\w-]{32,128}$/.test(k));
const digest = s => createHash('sha256').update(s).digest();
const ready = Boolean(endpoint && token && keys.length);
const authorized = header => keys.some(k=>timingSafeEqual(digest('Bearer '+k),digest(header || '')));
const storeKey = 'fortress:media:v1';

async function redis(...command) {
  const result = await fetch(endpoint, {method:'POST',headers:{Authorization:'Bearer '+token,
    'Content-Type':'application/json'},body:JSON.stringify(command),signal:AbortSignal.timeout(4000)});
  if (!result.ok) throw Error('Storage unavailable');
  const data = await result.json();
  if (data.error || !('result' in data)) throw Error('Redis command failed');
  return data.result;
}
function normalize(link) {
  const u = new URL(link);
  if (u.protocol !== 'https:' || u.username || u.password || u.port) throw Error();
  const host = u.hostname.replace(/^(www|m)\./,'');
  if (host === 'facebook.com') {
    const id = /^\/watch\/?$/.test(u.pathname) ? u.searchParams.get('v') :
      u.pathname.match(/^\/(?:[^/]+\/videos|reel|live\/video)\/(\d+)\/?$/)?.[1];
    if (/^\d{5,25}$/.test(id)) return 'https://www.facebook.com/watch/?v='+id;
  }
  const id = host==='youtu.be' ? u.pathname.slice(1) : host==='youtube.com' ?
    (u.pathname==='/watch' ? u.searchParams.get('v') : u.pathname.match(/^\/(?:live|shorts|embed)\/([\w-]+)\/?$/)?.[1]) : '';
  if (/^[\w-]{11}$/.test(id)) return 'https://www.youtube.com/watch?v='+id;
  throw Error();
}
const defaults = {version:0,mode:'auto',url:'',until:0,sermons:[
  ['The Triumph of Love','14','triumph-of-love'],['Victory over Anxiety','08','victory-over-anxiety'],['Overcoming Fear','01','overcoming-fear']
].map(([title,day,slug])=>({title,date:'2026-02-'+day,url:'/media/'+slug+'/',visible:true}))};
async function read() {
  const data = ready ? JSON.parse(await redis('GET',storeKey)) || defaults : defaults;
  if (data.mode==='manual' && data.until<=Date.now()) return {...data,mode:'auto',url:'',until:0};
  return data;
}
function validate(input,current) {
  const {mode,sermons} = input;
  if (!['manual','auto','offline'].includes(mode) || !Array.isArray(sermons) || sermons.length>250) throw Error();
  const url = mode==='manual' ? normalize(input.url) : '';
  const until = url ? (url===current.url && !input.restart ? current.until : Date.now()+4*3600000) : 0;
  return {version:current.version+1,mode,url,until,sermons:sermons.map(item=>{
    const title = item.title.trim();
    const date = item.date;
    if (!title || title.length>120 || !/^\d{4}-\d\d-\d\d$/.test(date) ||
        new Date(date).toISOString().slice(0,10)!==date || typeof item.visible!=='boolean') throw Error();
    const url = defaults.sermons.some(s=>s.url===item.url) ? item.url : normalize(item.url);
    const image=item.image||""; if(!/^[a-z0-9-]{0,64}$/.test(image))throw Error(); return {title,date,url,image,visible:item.visible};
  }).sort((a,b)=>b.date.localeCompare(a.date))};
}
async function save(data) {
  // Check and write in one operation so two editors cannot silently overwrite each other.
  const script = "local v=redis.call('GET',KEYS[1]); if (v and cjson.decode(v).version or 0)~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
  return redis('EVAL',script,1,storeKey,data.version-1,JSON.stringify(data));
}
module.exports={redis,ready,authorized,read,validate,save,normalize};
