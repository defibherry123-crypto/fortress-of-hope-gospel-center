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
