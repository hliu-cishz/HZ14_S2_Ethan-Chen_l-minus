const siteHeader = document.querySelector('.shop-header');
const siteNav = siteHeader.querySelector('nav');
const navToggle = siteHeader.querySelector('.nav-toggle');
const lampMenu = siteHeader.querySelector('.lamp-menu');
const lampTrigger = lampMenu.querySelector('button');
const list = lampMenu.querySelector('.product-list');
function showProducts(open) {
  lampTrigger.setAttribute('aria-expanded', String(open));
  list.hidden = !open;
}
navToggle.addEventListener('click', () => {
  const open = siteNav.classList.toggle('open');
  navToggle.setAttribute('aria-expanded', String(open));
  if (!open) showProducts(false);
});
lampMenu.addEventListener('pointerenter', event => {
  if (event.pointerType === 'mouse') showProducts(true);
});
lampMenu.addEventListener('pointerleave', () => {
  if (!list.contains(document.activeElement)) showProducts(false);
});
lampTrigger.addEventListener('click', event => {
  showProducts(event.detail && matchMedia('(hover:hover)').matches ? true : list.hidden);
});
lampMenu.addEventListener('focusout',event => {
  if (!lampMenu.contains(event.relatedTarget)) showProducts(false);
});
document.addEventListener('pointerdown',event => {
  if (!lampMenu.contains(event.target)) showProducts(false);
});
siteHeader.addEventListener('keydown',event => {
  if (event.key !== 'Escape') return;
  if (!list.hidden) { showProducts(false); lampTrigger.focus(); }
  else if (siteNav.classList.contains('open')) { navToggle.click(); navToggle.focus(); }
});
