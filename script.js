const navigation = document.querySelector('#navigation');
const menuToggle = document.querySelector('.menu-toggle');
const navLinks = navigation.querySelectorAll('a');
const mobileLayout = window.matchMedia('(max-width: 47.99rem)');

function showMenu(open) {
  navigation.classList.toggle('is-open', open);
  menuToggle.setAttribute('aria-expanded', String(open));
}

function markCurrentLink() {
  const hash = window.location.hash || '#home';
  navLinks.forEach(link => {
    if (link.hash === hash) link.setAttribute('aria-current', 'location');
    else link.removeAttribute('aria-current');
  });
}

menuToggle.addEventListener('click', () => showMenu(menuToggle.getAttribute('aria-expanded') === 'false'));
mobileLayout.addEventListener('change', () => showMenu(false));
window.addEventListener('hashchange', markCurrentLink);
markCurrentLink();

document.querySelector('.site-nav').addEventListener('keydown', event => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    showMenu(false);
    menuToggle.focus();
  }
});

document.querySelectorAll('a[href^="#"]').forEach(link => {
  link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    const target = document.getElementById(link.hash.slice(1));
    if (!target) return;
    event.preventDefault();
    showMenu(false);
    if (window.location.hash !== link.hash) history.pushState(null, '', link.hash);
    markCurrentLink();
    target.scrollIntoView({ block: 'start' });
    const heading = target.querySelector('h1, h2') ?? target;
    heading.focus({ preventScroll: true });
  });
});

const diagramLink = document.querySelector('#open-diagram');
const diagramDialog = document.querySelector('#diagram-dialog');
const diagramImage = document.querySelector('#diagram-image');
const diagramPreview = diagramLink.closest('figure').querySelector('img');

diagramLink.addEventListener('click', event => {
  if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || typeof diagramDialog.showModal !== 'function') return;
  event.preventDefault();
  diagramImage.replaceChildren(diagramPreview.cloneNode());
  diagramDialog.showModal();
});

diagramDialog.addEventListener('close', () => diagramLink.focus({ preventScroll: true }));
