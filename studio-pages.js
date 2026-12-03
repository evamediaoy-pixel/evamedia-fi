/* Navigation for the standalone EVA Studio information pages. */
(() => {
  const header = document.getElementById('hdr');
  const button = document.querySelector('.menuBtn');
  const nav = document.getElementById('main-nav');
  const close = () => {
    header.classList.remove('menu-open');
    button.setAttribute('aria-expanded', 'false');
  };
  button.addEventListener('click', () => {
    const open = header.classList.toggle('menu-open');
    button.setAttribute('aria-expanded', String(open));
  });
  nav.querySelectorAll('a').forEach(link => link.addEventListener('click', close));
  document.addEventListener('keydown', event => { if (event.key === 'Escape') close(); });
  document.addEventListener('click', event => { if (!header.contains(event.target)) close(); });
})();
