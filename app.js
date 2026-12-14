const localPhotos = {
  "prince": "/photos/prince.jpg",
  "evelyn": "/photos/evelyn.jpg",
  "together": "/photos/together.jpg",
  "4dda6cd2a5ba6f971e1fca7cd3d96679ccdd137fa21163e93e5f429d59d44f32": "/photos/prince.jpg",
  "e366f2b9534b3a0851601b9058cbb1eaaa8ed8eeca7bdbfd4112f1d4f091fcec": "/photos/evelyn.jpg",
  "06bffe18c9cfbf4d3f1133c9d04dbd6a9d17ed9cd999be9895df72bd56f1ea88": "/photos/together.jpg"
};
function photoURL(id){
  if(Object.hasOwn(localPhotos,id))return localPhotos[id];
  return /^[a-f0-9]{64}$/.test(id||'') ? '/api/photo?id='+id : undefined;
}
const churchData=fetch('/api/church').then(r=>r.ok?r.json():Promise.reject()).catch(()=>null);
if(document.querySelector("#scene")) {
const hero = document.querySelector('#scene');
const playback = document.querySelector('#playback');
function updatePlayback() {
  playback.textContent = hero.paused ? '▶' : '❚❚';
  playback.setAttribute('aria-label', (hero.paused ? 'Play' : 'Pause') + ' background video');
}
function playHero() {
  if (!hero.src) hero.src = 'Site.mp4';
  hero.play().catch(updatePlayback);
}
hero.onplay = hero.onpause = updatePlayback;
hero.onerror = () => {
  playback.hidden = true;
  hero.style.background = 'center / cover url(im2.jpg)';
};
playback.onclick = () => hero.paused ? playHero() : hero.pause();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) playHero();
}
const drawer = document.querySelector('dialog');
document.querySelector('#menu').onclick = () => drawer.showModal();
drawer.onclick = e => {
  if (e.target === drawer || e.target.closest('button')) drawer.close();
};
const search = document.querySelector('[type=search]');
if (search) {
  function filter() {
    let count = 0;
    for (const item of document.querySelectorAll('.message')) {
      item.hidden = !item.textContent.toLowerCase().includes(search.value.trim().toLowerCase());
      if (!item.hidden) count++;
    }
    document.querySelector('[role=status]').textContent = count ? '' : 'No matching messages. Try a different title or date.';
  }
  Promise.all([fetch('/api/media').then(r=>r.json()),churchData]).then(([{ready,sermons},site])=>{
    if (!ready) return;
    const grid = document.querySelector('[role=status] + .grid');
    const cards = sermons.map(({title,date,url,image},i)=>{
      const card=document.createElement('a');
      card.className='message';
      card.href=url;
      const img=document.createElement('img');
      const slot=({'triumph-of-love':2,'victory-over-anxiety':0,'overcoming-fear':1})[url.split('/').at(-2)]??i%3;
      img.src=photoURL(image)||photoURL(site?.portraits?.[slot])||photoURL(['prince','evelyn','together'][slot])||grid.querySelector('a[href$="'+url.split('/').at(-2)+'/"] img')?.src || '/im2.jpg';
      img.alt='';
      const name=document.createElement('strong');
      name.textContent=title;
      const day=new Date(date+'T00:00:00Z').toLocaleDateString('en-GB',{dateStyle:'long',timeZone:'UTC'});
      card.append(img,name,day);
      return card;
    });
    grid.replaceChildren(...cards);
    filter();
    if(!cards.length) document.querySelector('[role=status]').textContent='No messages are listed yet.';
  }).catch(()=>{}); // Keep the original archive when storage is offline.
  search.oninput = filter;
  search.form.onsubmit = e => { e.preventDefault(); filter(); };
}

const screenBox = document.querySelector('.screen');
const watch = document.querySelector('#watch');
const serviceTime = document.querySelector('#service-time');
function countdown() {
  // Uyo observes UTC+1 throughout the year.
  const now = Date.now();
  const sunday = new Date(now + 3600000);
  sunday.setUTCDate(sunday.getUTCDate() - sunday.getUTCDay());
  const next = [6, 8, 3 * 24 + 16, 7 * 24 + 6].map(hour => new Date(sunday).setUTCHours(hour,0,0,0)).find(time => time > now);
  const minutes = Math.ceil((next-now)/60000);
  serviceTime.textContent = 'Next scheduled service in ' + Math.floor(minutes/1440) + 'd ' +
    Math.floor(minutes/60)%24 + 'h ' + minutes%60 + 'm';
}
const waiting=screenBox?.firstElementChild;
function showStream(path) {
  const frame = document.createElement('iframe');
  frame.title = 'Fortress of Hope livestream';
  frame.allowFullscreen = true;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.src = path.startsWith('https://www.facebook.com/watch/?v=')
    ? 'https://www.facebook.com/plugins/video.php?show_text=false&width=960&href='+encodeURIComponent(path)
    : 'https://www.youtube.com/embed/' + path;
  screenBox.replaceChildren(frame);
}
async function checkLive() {
  if (document.hidden) return;
  try {
    const {channel,video,mode,url} = await (await fetch('/api/live')).json();
    const source = mode==='manual' ? (url.startsWith('https://www.facebook.com/') ? url : new URL(url).searchParams.get('v')) : video;
    const active = /^[\w-]{11}$/.test(source || '') || /^https:\/\/www\.facebook\.com\/watch\/\?v=\d+$/.test(source);
    document.querySelectorAll('nav a[href$="/online/"]').forEach(a => {
      a.classList.toggle('on-air',active);
      a.textContent = active ? '● Live Now' : 'Watch Live';
    });
    if (!screenBox) return;
    if (active) {
      if (screenBox.dataset.broadcast !== source) showStream(source);
      screenBox.dataset.broadcast = source;
    } else {
      if (screenBox.dataset.broadcast || mode==='offline') {
        screenBox.replaceChildren(waiting);
        delete screenBox.dataset.broadcast;
      }
      watch.hidden = !/^UC[\w-]{22}$/.test(channel || '');
      watch.onclick = () => showStream('live_stream?channel=' + channel);
    }
  } catch { /* Direct broadcast links remain available. */ }
}
if (screenBox) {
  countdown();
  setInterval(countdown,30000);
}
if (screenBox || document.querySelector('#scene')) {
  checkLive();
  setInterval(checkLive,60000);
}
