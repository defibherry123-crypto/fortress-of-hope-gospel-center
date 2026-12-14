const {randomBytes}=require('node:crypto');
const {redis}=require('../lib/media');
const root='https://fortress-of-hope-gospel-center.vercel.app';
module.exports=async(req,res)=>{
  res.setHeader('Cache-Control','no-store');
  const key=process.env.PAYSTACK_SECRET_KEY;
  const fail=(status,error)=>res.status(status).json({error});
  if(!/^sk_live_[a-z0-9]+$/i.test(key||''))return fail(503,'Online gifts are not enabled yet.');
  const call=async(path,body)=>{
    const response=await fetch('https://api.paystack.co/transaction/'+path,{
      method:body?'POST':'GET',headers:{Authorization:'Bearer '+key,'Content-Type':'application/json'},
      body:body?JSON.stringify(body):undefined,signal:AbortSignal.timeout(8000)});
    const out=await response.json();
    if(!response.ok||!out.status)throw Error();
    return out.data;
  };
  try{
    if(req.method==='GET'){
      const ref=req.query.reference;
      if(!/^foh_[a-f0-9]{32}$/.test(ref))return fail(400,'Invalid reference.');
      const saved=JSON.parse(await redis('GET','gift:'+ref));
      if(!saved)return fail(404,'Reference unavailable. Please contact the church.');
      const payment=await call('verify/'+ref);
      if(payment.status!=='success'||payment.reference!==ref||payment.currency!=='NGN'||payment.amount!==saved.amount)return fail(409,'Payment not confirmed. Check your payment status before trying again.');
      return res.json({...saved,ref,date:payment.paid_at});
    }
    if(req.method!=='POST')return fail(405,'Invalid method.');
    const {email,category,naira}=req.body||{};
    if(!['Tithe','Offering','Special donation'].includes(category)||!Number.isSafeInteger(naira)||naira<100||naira>10000000||
      typeof email!=='string'||email.length>200||!/^\S+@\S+\.\S+$/.test(email))return fail(400,'Check amount and email.');
    const reference='foh_'+randomBytes(16).toString('hex'),amount=naira*100;
    await redis('SET','gift:'+reference,JSON.stringify({amount,category}),'EX',2592000);
    const data=await call('initialize',{email,amount,reference,currency:'NGN',metadata:{category},callback_url:root+'/giving/ways/'});
    if(new URL(data.authorization_url).origin!=='https://checkout.paystack.com')throw Error();
    res.json({url:data.authorization_url});
  }catch{return fail(503,'Payment service unavailable. Check for confirmation before retrying.');}
};
