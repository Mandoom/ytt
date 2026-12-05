// Contáctanos form: validates in Spanish and POSTs the submission as JSON to a webhook.

// Make.com custom webhook that receives contact form submissions.
const WEBHOOK_URL = 'https://hook.us2.make.com/y70jv5mmdwl9au7woer12j2rfygi7nn6';

const form = document.getElementById('contact-form');
const statusBox = form.querySelector('.form-status');
const submitBtn = form.querySelector('.submit-btn');

const MESSAGES = {
  nombre: 'Escribe tu nombre.',
  email: 'Escribe un correo electrónico válido.',
  telefono: 'Escribe un número de WhatsApp o teléfono válido.',
  interes: 'Selecciona una opción.',
  consentimiento: 'Debes aceptar el tratamiento de datos para enviar el formulario.',
};

function setError(name, message) {
  const field = form.elements[name];
  const box = form.querySelector(`[data-error-for="${name}"]`);
  if (box) box.textContent = message || '';
  if (field) field.setAttribute('aria-invalid', message ? 'true' : 'false');
}

function validate() {
  const f = form.elements;
  const errors = {};
  if (f.nombre.value.trim().length < 2) errors.nombre = MESSAGES.nombre;
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(f.email.value.trim())) errors.email = MESSAGES.email;
  if (f.telefono.value.replace(/\D/g, '').length < 7) errors.telefono = MESSAGES.telefono;
  if (!f.interes.value) errors.interes = MESSAGES.interes;
  if (!f.consentimiento.checked) errors.consentimiento = MESSAGES.consentimiento;

  Object.keys(MESSAGES).forEach((name) => setError(name, errors[name]));
  const first = Object.keys(MESSAGES).find((name) => errors[name]);
  if (first) form.elements[first].focus();
  return !first;
}

// clear a field's error as soon as the person fixes it
form.addEventListener('input', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target.name, '');
});
form.addEventListener('change', (e) => {
  if (e.target.getAttribute('aria-invalid') === 'true') setError(e.target.name, '');
});

function showStatus(kind, message) {
  statusBox.hidden = false;
  statusBox.className = `form-status ${kind}`;
  statusBox.textContent = message;
}

function payload() {
  const f = form.elements;
  return {
    nombre: f.nombre.value.trim(),
    email: f.email.value.trim(),
    telefono: f.telefono.value.trim(),
    ciudad: f.ciudad.value.trim(),
    interes: f.interes.value,
    experiencia: f.experiencia.value,
    mensaje: f.mensaje.value.trim(),
    consentimiento: f.consentimiento.checked,
    pagina: window.location.href,
    enviado_en: new Date().toISOString(),
  };
}

form.addEventListener('submit', async (e) => {
  e.preventDefault();
  statusBox.hidden = true;

  // honeypot filled in = bot; pretend it worked
  if (form.elements.website.value) {
    form.reset();
    showStatus('success', '¡Gracias! Recibimos tu mensaje y te contactaremos muy pronto.');
    return;
  }
  if (!validate()) return;

  if (!WEBHOOK_URL) {
    console.warn('[contacto] WEBHOOK_URL no está configurado. Datos del formulario:', payload());
    showStatus('fail', 'El formulario aún no está conectado. Mientras tanto, escríbenos por WhatsApp al +57 310 435 2140.');
    return;
  }

  submitBtn.disabled = true;
  form.classList.add('is-sending');
  try {
    const res = await fetch(WEBHOOK_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload()),
    });
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    form.reset();
    showStatus('success', '¡Gracias! Recibimos tu mensaje y te contactaremos muy pronto.');
  } catch (err) {
    console.error('[contacto] Error al enviar:', err);
    showStatus('fail', 'No pudimos enviar tu mensaje. Intenta de nuevo o escríbenos por WhatsApp al +57 310 435 2140.');
  } finally {
    submitBtn.disabled = false;
    form.classList.remove('is-sending');
  }
});
