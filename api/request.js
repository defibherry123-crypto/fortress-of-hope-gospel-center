const {redis}=require('../lib/media');
const {prefix,adminEnabled,clean,hash,randomBytes}=require('../lib/church');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  if(!adminEnabled()||req.method!=='POST')return res.status(403).json({error:'Private forms are unavailable.'});
  let note;
  try{
    const {type,name,contact,message,consent}=req.body;
    if(!['Prayer','Membership','Testimony','Message','Appointment','Counselling'].includes(type)||consent!==true)throw Error();
    note={type,name:clean(name,80),contact:clean(contact,150),message:clean(message,1800),id:randomBytes(16).toString('hex'),time:Date.now()};
    if(!note.message||(type!=='Prayer'&&(!note.name||!note.contact)))throw Error();
  }catch{return res.status(400).json({error:'Check your details and consent.'});}
  const counter=prefix+'limit:'+hash(String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'local')+Math.floor(Date.now()/3600000));
  const n=await redis('INCR',counter);
  if(n===1)await redis('EXPIRE',counter,3600);
  if(n>6)return res.status(429).json({error:'Please try again later.'});
  await redis('SET',prefix+'note:'+note.id,JSON.stringify(note),'EX',2592000);
  await redis('ZREMRANGEBYSCORE',prefix+'inbox','-inf',Date.now()-2592000000);
  await redis('ZADD',prefix+'inbox',note.time,note.id);
  res.json({ok:true});
};
