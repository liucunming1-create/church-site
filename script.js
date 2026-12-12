const toggle = document.querySelector('.menu-toggle');
const nav = document.querySelector('.site-nav');
const groups = nav.querySelectorAll('details');

function closeMenu() {
  nav.classList.remove('is-open');
  toggle.setAttribute('aria-expanded', 'false');
  groups.forEach(group => { group.open = false; });
}

toggle.addEventListener('click', () => {
  if (nav.classList.contains('is-open')) {
    closeMenu();
  } else {
    nav.classList.add('is-open');
    toggle.setAttribute('aria-expanded', 'true');
  }
});

groups.forEach(group => {
  group.addEventListener('toggle', () => {
    if (group.open) {
      groups.forEach(other => {
        if (other !== group) other.open = false;
      });
    }
  });
});

document.addEventListener('click', event => {
  if (toggle.contains(event.target)) return;
  if (!nav.contains(event.target) || event.target.closest('a')) closeMenu();
});

document.addEventListener('keydown', event => {
  if (event.key !== 'Escape') return;
  const opened = nav.querySelector('details[open]');
  if (opened) {
    opened.open = false;
    opened.querySelector('summary').focus();
  } else if (nav.classList.contains('is-open')) {
    closeMenu();
    toggle.focus();
  }
});

document.querySelector('#year').textContent = new Date().getFullYear();

const photoLinks = document.querySelectorAll('[data-viewer]');
if (photoLinks.length && typeof HTMLDialogElement !== 'undefined') {
  const english = document.documentElement.lang.startsWith('en');
  const viewer = document.createElement('dialog');
  viewer.className = 'viewer';
  viewer.setAttribute('aria-label', english ? 'Photo viewer' : '查看大图');
  viewer.innerHTML = `
    <div class="viewer-top">
      <a target="_blank" rel="noopener">${english ? 'Open full size' : '查看原图'} ↗</a>
      <button type="button" aria-label="${english ? 'Close' : '关闭'}" autofocus>×</button>
    </div>
    <img alt="" draggable="false"/>
    <div class="viewer-nav">
      <button type="button" aria-label="${english ? 'Previous photo' : '上一张'}">←</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" aria-label="${english ? 'Next photo' : '下一张'}">→</button>
    </div>`;
  document.body.append(viewer);
  const image = viewer.querySelector('img');
  const original = viewer.querySelector('a');
  const caption = viewer.querySelector('span');
  const [dismiss, previous, next] = viewer.querySelectorAll('button');
  let photos, index, touch;

  function showPhoto(position) {
    index = (position + photos.length) % photos.length;
    const photo = photos[index];
    original.href = image.src = photo.src;
    image.alt = photo.alt;
    const multiple = photos.length > 1;
    previous.hidden = next.hidden = !multiple;
    caption.textContent = multiple ? `${index + 1} / ${photos.length}　${photo.alt}` : photo.alt;
  }

  photoLinks.forEach(link => link.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || !viewer.showModal) return;
    event.preventDefault();
    photos = link.querySelectorAll('img');
    showPhoto(0);
    viewer.showModal();
  }));

  dismiss.addEventListener('click', () => viewer.close());
  viewer.addEventListener('click', event => {
    if (event.target === viewer) viewer.close();
  });
  previous.addEventListener('click', () => showPhoto(index - 1));
  next.addEventListener('click', () => showPhoto(index + 1));
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') showPhoto(index + 1);
    if (event.key === 'ArrowLeft') showPhoto(index - 1);
  });
  image.addEventListener('touchstart', event => {
    touch = event.touches.length === 1 ? event.touches[0] : null;
  }, { passive: true });
  image.addEventListener('touchend', event => {
    if (!touch || photos.length < 2) return;
    const dx = event.changedTouches[0].clientX - touch.clientX;
    const dy = event.changedTouches[0].clientY - touch.clientY;
    if (Math.abs(dx) > Math.max(45, Math.abs(dy))) showPhoto(index + (dx < 0 ? 1 : -1));
    touch = null;
  });
}
