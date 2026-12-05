// Interactions for the static EKA page (replaces the original React/Radix behaviour).

// ---- Accordions: each trigger opens/closes its panel independently.
document.querySelectorAll('button[data-radix-collection-item]').forEach((trigger) => {
  const region = document.querySelector(`[role="region"][aria-labelledby="${trigger.id}"]`);
  if (!region) return;
  const item = trigger.closest('h3').parentElement;
  const stateful = [item, trigger.closest('h3'), trigger, region];

  // like the original, panels open/close instantly; data-state drives the chevron rotation
  trigger.addEventListener('click', () => {
    const opening = trigger.getAttribute('aria-expanded') !== 'true';
    region.hidden = !opening;
    stateful.forEach((el) => { el.dataset.state = opening ? 'open' : 'closed'; });
    trigger.setAttribute('aria-expanded', String(opening));
  });
});

// ---- Mobile menu
const header = document.querySelector('header');
const menuBtn = header.querySelector('button[aria-expanded]');
const desktopNav = header.querySelector('nav[aria-label="Principal"]');
const ICONS = {
  open: '<path d="M4 5h16"></path><path d="M4 12h16"></path><path d="M4 19h16"></path>',
  close: '<path d="M18 6 6 18"></path><path d="m6 6 12 12"></path>',
};

let mobileNav = null;

function buildMobileNav() {
  const nav = document.createElement('nav');
  nav.className = 'border-t border-border bg-background px-5 pb-5 md:hidden';
  nav.setAttribute('aria-label', 'Móvil');
  nav.id = 'menu-movil';
  desktopNav.querySelectorAll('a[href^="#"]').forEach((a) => {
    const link = document.createElement('a');
    link.href = a.getAttribute('href');
    link.className = 'block py-3 text-base';
    link.textContent = a.textContent;
    nav.append(link);
  });
  const cta = header.querySelector('a[href^="https://wa.me/"]').cloneNode(true);
  cta.classList.add('mt-2', 'w-full');
  nav.append(cta);
  nav.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  return nav;
}

function setMenu(open) {
  if (open && !mobileNav) mobileNav = buildMobileNav();
  if (open) header.append(mobileNav);
  else if (mobileNav) mobileNav.remove();
  menuBtn.setAttribute('aria-expanded', String(open));
  menuBtn.setAttribute('aria-label', open ? 'Cerrar menú' : 'Abrir menú');
  menuBtn.querySelector('svg').innerHTML = open ? ICONS.close : ICONS.open;
  menuBtn.querySelector('svg').setAttribute('class', `lucide ${open ? 'lucide-x' : 'lucide-menu'}`);
}

menuBtn.setAttribute('aria-controls', 'menu-movil');
menuBtn.addEventListener('click', () => setMenu(menuBtn.getAttribute('aria-expanded') !== 'true'));
