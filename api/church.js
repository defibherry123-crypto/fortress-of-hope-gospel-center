const {redis}=require('../lib/media');
const {prefix,content,validate,role,clean,image,save,adminEnabled,hash,randomBytes}=require('../lib/church');
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','private, no-store');
  const fail=(status,error)=>res.status(status).json({error});
  const staffKey=prefix+'staff';
  try {
    if(req.method==='GET'){
      const data=await content();
      res.setHeader('Cache-Control','private, no-store');
      const {WHATSAPP_NUMBER,BANK_NAME,BANK_ACCOUNT,BANK_HOLDER,PAYSTACK_SECRET_KEY}=process.env;
      return res.json({...data,whatsapp:/^[1-9]\d{7,14}$/.test(WHATSAPP_NUMBER||'')?WHATSAPP_NUMBER:'',
        bank:BANK_NAME&&BANK_HOLDER&&/^\d{10}$/.test(BANK_ACCOUNT||'')?[BANK_NAME,BANK_HOLDER,BANK_ACCOUNT]:null,
        payments:/^sk_live_[a-z0-9]+$/i.test(PAYSTACK_SECRET_KEY||''),inbox:adminEnabled()});
    }
    if(req.method!=='POST')return fail(405,'Invalid method');
    const who=await role(req.headers.authorization);
    if(!who)return fail(401,'Invalid staff key.');
    const b=req.body||{};
    if(b.action==='open')return res.json({role:who,content:['admin','media'].includes(who)?await content():null});
    if(['admin','media'].includes(who)){
      if(b.action==='publish'){
        let data;
        try{data=validate(b.data);}catch{return fail(400,'Check each title, date, photo and description.');}
        if(!await save(data))return fail(409,'Another editor published changes. Reload before editing.');
        return res.json(data);
      }
      if(b.action==='photos'){
        const cursor=String(b.cursor||'0');
        if(!/^\d{1,20}$/.test(cursor))return fail(400,'Invalid page.');
        const [next,keys]=await redis('SCAN',cursor,'MATCH',prefix+'photo:*','COUNT',40);
        const ids=keys.map(k=>k.slice((prefix+'photo:').length)).filter(id=>/^[a-f0-9]{64}$/.test(id));
        return res.json({next:String(next),ids});
      }
      if(b.action==='photo'){
        const raw=b.photo;
        if(typeof raw!=='string'||raw.length>950000||!/^data:image\/jpeg;base64,\/9j\//.test(raw))return fail(400,'Select a JPEG under 690 KB.');
        const id=hash(raw);
        await redis('SET',prefix+'photo:'+id,raw);
        return res.json({id});
      }
    }
    if(b.action==='pastor'){
      if(who!=='admin')return fail(403,'Use the pastor’s private key for this dashboard.');
      return res.json({role:who,content:await content()});
    }
    if(['admin','care'].includes(who)&&adminEnabled()){
      const canRead=note=>who==='admin'||['Prayer','Membership','Testimony'].includes(note.type);
      if(b.action==='inbox'){
        const now=Date.now();
        const offset=Number.isSafeInteger(b.offset)&&b.offset>=0?b.offset:0;
        const keys=await redis('ZREVRANGEBYSCORE',prefix+'inbox','+inf',now-30*86400000,'LIMIT',offset,51);
        const rows=keys.length?await redis('MGET',...keys.slice(0,50).map(k=>prefix+'note:'+k)):[];
        const items=rows.filter(Boolean).map(x=>JSON.parse(x)).filter(canRead);
        return res.json(b.paged?{items,more:keys.length>50}:items);
      }
      if(['remove','status'].includes(b.action)&&/^[a-f0-9]{32}$/.test(b.id)){
        const record=prefix+'note:'+b.id;
        const raw=await redis('GET',record);
        if(!raw||!canRead(JSON.parse(raw)))return fail(404,'Request unavailable.');
        if(b.action==='status'){
          if(!['New','Read','Follow up','Completed'].includes(b.status))return fail(400,'Invalid status.');
          const updated=JSON.stringify({...JSON.parse(raw),status:b.status});
          const result=await redis('EVAL',"if redis.call('GET',KEYS[1])~=ARGV[1] then return 0 end; redis.call('SET',KEYS[1],ARGV[2],'KEEPTTL'); return 1",1,record,raw,updated);
          if(!result)return fail(409,'This request changed. Refresh the inbox.');
        }else{
          await redis('DEL',record);
          await redis('ZREM',prefix+'inbox',b.id);
        }
        return res.json({ok:true});
      }
    }
    if(who!=='admin')return fail(403,'Access denied.');
    if(b.action==='staff')return res.json((await redis('HVALS',staffKey)).map(x=>JSON.parse(x)));
    if(b.action==='invite'&&['media','care'].includes(b.role)&&typeof b.name==='string'&&b.name.trim()&&b.name.length<=60){
      const key=randomBytes(32).toString('hex');
      const id=randomBytes(16).toString('hex');
      await redis('HSET',staffKey,hash('Bearer '+key),JSON.stringify({id,name:clean(b.name),role:b.role}));
      return res.json({key});
    }
    if(b.action==='revoke'){
      const records=await redis('HGETALL',staffKey);
      for(let i=0;i<records.length;i+=2)if(JSON.parse(records[i+1]).id===b.id)await redis('HDEL',staffKey,records[i]);
      return res.json({ok:true});
    }
    return fail(400,'Unknown action.');
  } catch {return fail(503,'Storage unavailable. Try again.');}
};
