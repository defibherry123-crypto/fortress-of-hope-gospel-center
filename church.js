'use strict';
const byId=id=>document.getElementById(id);
function element(tag,text='',cls=''){
  const node=document.createElement(tag);
  node.textContent=text;node.className=cls;
  return node;
}
function anchor(href,label,cls=''){
  const a=element('a',label,cls);a.href=href;return a;
}
function picture(url,alt){
  const img=element('img');img.alt=alt;img.loading='lazy';img.src=url;
  return img;
}
const today=new Date(Date.now()+3600000).toISOString().slice(0,10);
function events(rows){
  const target=byId('events-list');
  if(!target)return;
  target.replaceChildren();
  const future=rows.filter(x=>x.date.slice(0,10)>=today).sort((a,b)=>a.date.localeCompare(b.date));
  if(!future.length)target.append(element('p','Join us on Sundays at 7 am and 9 am or Wednesdays at 5 pm for our Communion and Anointing Service in Uyo.'));
  for(const item of future.slice(0,location.pathname==='/'?2:100)){
    const when=new Date(item.date+':00+01:00');
    const format=opts=>when.toLocaleString('en-GB',{timeZone:'Africa/Lagos',...opts});
    const card=element('article','','occasion');
    const art=element('div','',item.image==='carol'?'poster festive':'poster');
    art.append(element('b',format({day:'numeric'})),element('span',format({month:'short',year:'numeric'})));
    const link=photoURL(item.image);
    if(link){
      const image=picture(link,item.title+' flyer');
      image.onload=()=>{
        const full=anchor(link,'');
        full.append(image);
        art.replaceChildren(full);
      };
      image.loading='eager';
    }
    const info=element('div','','occasion-text');
    const date=format({weekday:'long',day:'numeric',month:'long',year:'numeric'});
    const time=format({hour:'numeric',minute:'2-digit',hour12:true});
    info.append(element('h3',item.title),element('strong',date+' · '+time+' WAT'),element('p',item.text),
      element('p','Fortress, Ibiaku, opposite NDLEA, Nwaniba Road, Uyo.'));
    const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace('.000','');
    const params=new URLSearchParams({action:'TEMPLATE',text:item.title,location:'Fortress of Hope Gospel Centre, Ibiaku, Nwaniba Road, Uyo',dates:stamp(when)+'/'+stamp(new Date(+when+3600000))});
    const invite=item.title+' · '+date+' · '+time+' WAT · Fortress of Hope Gospel Centre, Ibiaku, opposite NDLEA, Nwaniba Road, Uyo. '+location.origin+'/events/';
    info.append(anchor('https://calendar.google.com/calendar/render?'+params,'Add to calendar ↗'),document.createTextNode('  ·  '),anchor('https://wa.me/?text='+encodeURIComponent(invite),'Share on WhatsApp'));
    card.append(art,info);target.append(card);
  }
}
function devotions(entries){
  const target=byId('reading');
  if(!target)return;
  const week=[
    ['Gather together','Hebrews 10:24–25','Look around after worship. Who might appreciate an introduction or a seat beside you?'],
    ['A quiet beginning','Psalm 5:3','Before opening your messages, bring one concern to God in prayer. Leave a little silence before you begin the day.'],
    ['Listen first','James 1:19','Give someone your full attention today. Ask what they need before offering advice.'],
    ['Carry one another','Galatians 6:2','Think of someone facing a difficult week. Offer one practical way to lighten their load.'],
    ['A grateful heart','Psalm 103:1–5','Name three gifts you have received this week. Thank God for each one.'],
    ['Make peace','Romans 12:18','Where it is safe to do so, take one small step towards peace in a strained relationship.'],
    ['Rest with God','Matthew 11:28–30','Set aside a few minutes to rest. Tell Jesus what has made you weary this week.']
  ];
  const [title,verse,text]=week[new Date(today).getUTCDay()];
  const row=entries.find(e=>e.date===today);
  target.append(element('p',today,'eyeline'),element('h3',row?.title||title),element('p',row?'Reflection':'Read '+verse),element('p',row?.text||text));
}
function display(data){
  events(data.events);devotions(data.devotionals);
  const portraits=(data.portraits||['prince','evelyn','together']).map(photoURL);
  document.querySelectorAll('[data-portrait]').forEach(img=>{
    const url=portraits[img.dataset.portrait];if(url)img.src=url;
  });
  const detail=['victory-over-anxiety','overcoming-fear','triumph-of-love'].indexOf(location.pathname.split('/')[2]);
  if(detail>=0 && portraits[detail]){
    document.querySelector('.banner')?.style.setProperty('--photo','url("'+portraits[detail]+'")');
  }
  const gallery=byId('gallery');
  if(gallery){
    const pictures=[...data.gallery.map(g=>[photoURL(g.image),g.title]),...[2,0,1].map(i=>[portraits[i],'Pastoral ministry']),['/im1.jpg','Sunday worship'],['/img5.jpg','Our congregation'],['/im2.jpg','Fellowship in Uyo']];
    for(const [src,title] of pictures){
      if(!src)continue;
      const a=anchor(src,'');a.append(picture(src,title));gallery.append(a);
    }
  }
  const stories=byId('stories');
  if(stories&&data.testimonies.length){
    stories.replaceChildren();
    for(const story of data.testimonies){
      const quote=element('blockquote',story.text);quote.append(element('p',story.title));stories.append(quote);
    }
  }
  if(data.announcement&&location.pathname==='/')document.querySelector('main').prepend(element('div',data.announcement,'announcement'));
  if(data.whatsapp)document.querySelector('footer div').append(anchor('https://wa.me/'+data.whatsapp,'WhatsApp'));
  if(data.inbox)document.querySelectorAll('[data-request]').forEach(form=>{
    form.hidden=false;form.nextElementSibling.hidden=true;
    form.onsubmit=async e=>{
      e.preventDefault();
      const button=form.querySelector('button');button.disabled=true;
      const status=form.querySelector('[role=status]');
      try{
        const fields=Object.fromEntries(new FormData(form));
        await send('/api/request',{...fields,type:fields.topic||form.dataset.request,consent:fields.consent==='on'});
        form.reset();status.textContent=fields.topic==='Appointment'?'Your meeting request has been received. Please wait for confirmation.':'Thank you. Your message has been received privately.';
      }catch(err){status.textContent=err.message;}finally{button.disabled=false;}
    };
  });
  if(byId('bank')&&data.bank)byId('bank').textContent=data.bank.join(' · ');
  if(byId('gift')&&data.payments){
    const form=byId('gift');form.hidden=false;
    form.onsubmit=async e=>{
      e.preventDefault();
      const fields=Object.fromEntries(new FormData(form));
      const button=form.querySelector('button');button.disabled=true;
      try{const {url}=await send('/api/give',{...fields,naira:Number(fields.naira)});location.assign(url);}
      catch(err){byId('receipt').textContent=err.message;button.disabled=false;}
    };
  }
}
async function send(url,body){
  const response=await fetch(url,body?{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}:{});
  const data=await response.json();
  if(!response.ok)throw Error(data.error||'Please try again.');
  return data;
}
const ref=new URLSearchParams(location.search).get('reference');
if(ref&&byId('receipt')){
  const receipt=byId('receipt');receipt.textContent='Verifying payment…';receipt.scrollIntoView();
  send('/api/give?reference='+encodeURIComponent(ref)).then(data=>{
    receipt.replaceChildren(element('h3','Fortress of Hope · Gift receipt'),element('p',data.category+' · ₦'+(data.amount/100).toLocaleString()+' · '+data.date),element('p',data.ref));
    const print=element('button','Print receipt','btn');print.onclick=()=>window.print();receipt.append(print);
  }).catch(err=>receipt.textContent=err.message);
}
churchData.then(data=>data?display(data):devotions([])).catch(()=>devotions([]));
