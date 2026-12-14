// One-time recovery of the two requested portraits from the first publication.
// Only a unique pair at the original sizes with matching stage and clothing colours is eligible.
const {redis}=require('./lib/media');
const {content,save,prefix,hash}=require('./lib/church');
const {decode}=require('jpeg-js');
function matches(raw){
  const {data,width:w,height:h}=decode(Buffer.from(raw.split(',')[1],'base64'),{maxResolutionInMP:3,maxMemoryUsageInMB:64});
  function sample(x,y,fn){
    let hits=0;
    for(let i=x-8;i<=x+8;i++)for(let j=y-8;j<=y+8;j++){
      const s=4*(w*j+i);
      if(fn(data[s],data[s+1],data[s+2]))hits++;
    }
    return hits>140;
  }
  const blue=(r,g,b)=>b>85&&b>r*1.65&&b>g*1.35;
  const red=(r,g,b)=>r>75&&r>g*1.45&&r>b*1.45;
  const dark=(r,g,b)=>Math.max(r,g,b)<84;
  const light=(r,g,b)=>Math.min(r,g,b)>150;
  const warm=(r,g,b)=>r>78&&r>g*1.16&&g>b;
  if(w===1280&&h===854&&sample(125,420,blue)&&sample(1150,470,blue)&&sample(659,308,red)&&sample(696,65,warm)&&sample(608,265,light)&&sample(465,313,dark))return 0;
  if(w===720&&h===480&&sample(80,342,red)&&sample(610,385,red)&&sample(346,69,warm)&&sample(390,58,dark)&&sample(348,322,warm)&&sample(240,287,dark))return 1;
}
async function recover(){
  const state=await content();
  if(state.version!==1||state.portraits.join()!=='prince,evelyn,together')return 'unchanged';
  const found=[new Set(),new Set()];
  let cursor='0',count=0;
  do{
    const [next,keys]=await redis('SCAN',cursor,'MATCH',prefix+'photo:*','COUNT',100);
    cursor=String(next);
    for(const k of keys){
      if(++count>30)return 'manual';
      const raw=await redis('GET',k);
      if(!raw||k!==prefix+'photo:'+hash(raw))continue;
      try{
        const index=matches(raw);
        if(index!==undefined)found[index].add(hash(raw));
      }catch{}
    }
  }while(cursor!=='0');
  if(!count)return 'empty';
  if(found.some(s=>s.size!==1))return 'manual';
  state.portraits=[...found[0],...found[1],'together'];
  state.version++;
  return await save(state)?'recovered':'unchanged';
}
if(process.env.VERCEL_ENV==='production'){
  recover().catch(()=>'unavailable').then(status=>require('fs').writeFileSync('portrait-check.txt',status));
}
