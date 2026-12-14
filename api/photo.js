const {redis}=require('../lib/media');
module.exports=async(req,res)=>{
  if(!/^[a-f0-9]{64}$/.test(req.query.id||''))return res.status(404).end();
  const data=await redis('GET','fortress:church:photo:'+req.query.id);
  if(!data)return res.status(404).end();
  res.setHeader('Content-Type','image/jpeg');
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Cache-Control','public,max-age=31536000,immutable');
  res.end(Buffer.from(data.split(',')[1],'base64'));
};
