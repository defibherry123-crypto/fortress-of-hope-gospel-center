const {redis,authorized}=require('./media');
const {createHash,randomBytes,timingSafeEqual}=require('node:crypto');
const hash=s=>createHash('sha256').update(s).digest('hex');
const prefix='fortress:church:';
const defaults={version:0,announcement:'',events:[
 {title:'Christmas Carol',date:'2026-12-16T17:00',image:'carol',text:'Celebrate the birth of Jesus with an evening of carols and worship.'},
 {title:'Cross Over Service',date:'2026-12-31T21:00',image:'crossover',text:'Pray with us as we give thanks for 2026 and welcome the new year.'}
],testimonies:[],devotionals:[],gallery:[]};
const content=async()=>JSON.parse(await redis('GET',prefix+'content'))||defaults;
const pastorKey=(process.env.CHURCH_ADMIN_KEY||'').trim();
const adminEnabled=()=>/^[!-~]{32,128}$/.test(pastorKey)
  && !authorized('Bearer '+pastorKey)
  && !(process.env.MEDIA_TEAM_KEYS||'').split(',').some(k=>k.trim()===pastorKey);
async function role(header='') {
  if(adminEnabled() && timingSafeEqual(Buffer.from(hash(header)),Buffer.from(hash('Bearer '+pastorKey))))return 'admin';
  if(authorized(header))return 'media';
  if(!/^Bearer [a-f0-9]{64}$/.test(header))return '';
  const staff=JSON.parse(await redis('HGET',prefix+'staff',hash(header)));
  return staff?.role||'';
}
function clean(s,n=160) {
  if(typeof s!=='string'||s.length>n)throw Error();
  return s.trim();
}
function image(s) {
  if(!/^[a-z0-9-]{1,64}$/.test(s))throw Error();
  return s;
}
function validate(input){
  const data={portraits:["prince","evelyn","together"].map((slot,i)=>image(input.portraits?.[i]||slot)),announcement:clean(input.announcement,350),version:input.version+1};
  if(!Number.isSafeInteger(input.version)||input.version<0)throw Error();
  for(const k of ['events','devotionals','testimonies','gallery']){
    if(!Array.isArray(input[k])||input[k].length>100)throw Error();
    data[k]=input[k].map(row=>{
      const title=clean(row.title), text=clean(row.text||'',2500);
      if(!title||(!text&&['devotionals','testimonies'].includes(k)))throw Error();
      const entry={title,text};
      if(k==='events'||k==='devotionals'){
        const date=clean(row.date);
        if(!(k==='events'?/^\d{4}-\d\d-\d\dT\d\d:\d\d$/:/^\d{4}-\d\d-\d\d$/).test(date)||!Number.isFinite(Date.parse(date)))throw Error();
        entry.date=date;
      }
      if(row.image)entry.image=image(row.image);
      if(k==='gallery'&&!entry.image)throw Error();
      return entry;
    });
  }
  return data;
}
async function save(data){
  const script="local v=redis.call('GET',KEYS[1]); if (v and cjson.decode(v).version or 0)~=tonumber(ARGV[1]) then return 0 end; redis.call('SET',KEYS[1],ARGV[2]); return 1";
  return redis('EVAL',script,1,prefix+'content',data.version-1,JSON.stringify(data));
}
module.exports={prefix,content,validate,role,clean,image,save,adminEnabled,hash,randomBytes};
