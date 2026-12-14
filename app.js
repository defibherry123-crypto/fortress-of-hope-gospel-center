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
  const next = [6,8,174].map(hour => new Date(sunday).setUTCHours(hour,0,0,0)).find(time => time > now);
  const minutes = Math.ceil((next-now)/60000);
  serviceTime.textContent = 'Next scheduled service in ' + Math.floor(minutes/1440) + 'd ' +
    Math.floor(minutes/60)%24 + 'h ' + minutes%60 + 'm';
}
function showStream(path) {
  const frame = document.createElement('iframe');
  frame.title = 'Fortress of Hope livestream';
  frame.allowFullscreen = true;
  frame.allow = 'autoplay; encrypted-media; picture-in-picture';
  frame.src = 'https://www.youtube.com/embed/' + path;
  screenBox.replaceChildren(frame);
}
async function checkLive() {
  if (document.hidden) return;
  try {
    const {channel,video} = await (await fetch('/api/live')).json();
    const active = /^[\w-]{11}$/.test(video || '');
    document.querySelectorAll('nav a[href$="/online/"]').forEach(a => {
      a.classList.toggle('on-air',active);
      a.textContent = active ? '● Live Now' : 'Watch Live';
    });
    if (!screenBox) return;
    if (active && screenBox.dataset.broadcast !== video) {
      showStream(video);
      screenBox.dataset.broadcast = video;
    } else if (/^UC[\w-]{22}$/.test(channel || '')) {
      watch.hidden = false;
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
