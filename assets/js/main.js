// Interactivity for the static YTT landing page (replaces the original Next.js/React behavior).

const WHATSAPP_NUMBER = '573104352140';
const WHATSAPP_MESSAGES = {
  contact: '¡Hola! Me interesa el Yoga Teacher Training 200 horas de Mitho Prana. Me gustaría recibir más información.',
  waitlist: '¡Hola! Me interesa estudiar un módulo individual del YTT. ¿Podrían agregarme a la lista de espera?',
};

const FAQ_ANSWERS = [
  'No, el único requisito es que tengas un deseo genuino de aprender. Este entrenamiento es tanto para quienes quieren aprender como para quienes quieren enseñar.',
  'El formato de fines de semana está diseñado para que puedas hacerlo mientras mantienes otras responsabilidades. Es un compromiso profundo, pero posible de organizar.',
  'Sí, ofrecemos planes de pago mensuales. Solo necesitas hacer la reserva inicial y coordinamos contigo el resto del cronograma.',
  'Está avalada por Yoga Alliance, lo cual significa que podrás registrarte como RYT-200 y enseñar en cualquier lugar del mundo con un respaldo reconocido internacionalmente.',
];

const PLAY_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 text-primary ml-1" aria-hidden="true"><path d="M5 5a2 2 0 0 1 3.008-1.728l11.997 6.998a2 2 0 0 1 .003 3.458l-12 7A2 2 0 0 1 5 19z"></path></svg>';
const PAUSE_ICON = '<svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="w-8 h-8 text-primary" aria-hidden="true"><rect x="14" y="3" width="5" height="18" rx="1"></rect><rect x="5" y="3" width="5" height="18" rx="1"></rect></svg>';

// --- WhatsApp buttons ---
document.querySelectorAll('[data-whatsapp]').forEach((btn) => {
  btn.addEventListener('click', () => {
    const text = encodeURIComponent(WHATSAPP_MESSAGES[btn.dataset.whatsapp]);
    window.open(`https://wa.me/${WHATSAPP_NUMBER}?text=${text}`, '_blank');
  });
});

// --- FAQ accordion (one open at a time) ---
const faqButtons = [...document.querySelectorAll('[data-faq]')];
faqButtons.forEach((btn, i) => {
  const panel = document.createElement('div');
  panel.className = 'px-6 pb-6';
  panel.hidden = true;
  panel.innerHTML = '<p class="text-muted-foreground"></p>';
  panel.firstChild.textContent = FAQ_ANSWERS[i] || '';
  btn.after(panel);

  btn.addEventListener('click', () => {
    const opening = panel.hidden;
    faqButtons.forEach((other) => {
      other.nextElementSibling.hidden = true;
      other.setAttribute('aria-expanded', 'false');
      other.querySelector('svg')?.classList.remove('rotate-180');
    });
    if (opening) {
      panel.hidden = false;
      btn.setAttribute('aria-expanded', 'true');
      btn.querySelector('svg')?.classList.add('rotate-180');
    }
  });
});

// --- Instructor video cards (HLS streams) ---
function setupVideo(video) {
  const src = video.dataset.hls;
  const frame = video.parentElement;
  const loading = frame.querySelector('.animate-pulse')?.parentElement;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'absolute inset-0 flex items-center justify-center bg-black/20 opacity-0 group-hover:opacity-100 transition-opacity';
  button.innerHTML = `<div class="w-16 h-16 bg-white/90 rounded-full flex items-center justify-center shadow-lg">${PLAY_ICON}</div>`;
  button.setAttribute('aria-label', 'Reproducir video');

  const toggle = () => (video.paused ? video.play() : video.pause());
  const ready = () => {
    loading?.remove();
    if (!button.isConnected) frame.appendChild(button);
  };
  const failed = () => {
    if (loading) loading.querySelector('.animate-pulse').textContent = 'Video no disponible';
  };

  video.addEventListener('click', toggle);
  button.addEventListener('click', toggle);
  video.addEventListener('play', () => { button.firstChild.innerHTML = PAUSE_ICON; });
  video.addEventListener('pause', () => { button.firstChild.innerHTML = PLAY_ICON; });

  if (window.Hls && window.Hls.isSupported()) {
    const hls = new window.Hls({ enableWorker: false });
    hls.loadSource(src);
    hls.attachMedia(video);
    hls.on(window.Hls.Events.MANIFEST_PARSED, ready);
    hls.on(window.Hls.Events.ERROR, (_, data) => { if (data.fatal) failed(); });
  } else if (video.canPlayType('application/vnd.apple.mpegurl')) {
    video.src = src;
    video.addEventListener('loadedmetadata', ready);
    video.addEventListener('error', failed);
  } else {
    failed();
  }
}

document.querySelectorAll('video[data-hls]').forEach(setupVideo);
