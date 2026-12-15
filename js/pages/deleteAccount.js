import { isEn } from '../i18n.js';
import { mountShell } from '../shell.js';
import { submitDeletionRequest } from '../supabaseClient.js';

function init() {
  mountShell({ root: '../../', active: 'aog' });

  const form = document.getElementById('deletion-form');
  const feedback = document.getElementById('deletion-feedback');

  form?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const en = isEn();
    const playerCode = document.getElementById('del-player-id').value.trim().toUpperCase();
    const email = document.getElementById('del-email').value.trim();
    const reason = document.getElementById('del-reason').value.trim();

    if (!playerCode || !email || !email.includes('@')) {
      feedback.className = 'notice err';
      feedback.textContent = en
        ? 'Enter a valid Player ID (AOG-XXXX-XXXX) and email address.'
        : 'Ingresa un ID de Jugador válido (AOG-XXXX-XXXX) y un correo electrónico.';
      feedback.classList.remove('hidden');
      return;
    }

    const res = await submitDeletionRequest({ playerCode, email, reason });
    feedback.classList.remove('hidden');
    if (res.ok) {
      feedback.className = 'notice ok';
      feedback.textContent = en
        ? `Deletion request registered (Ticket ${res.ticket}). DYLTEC Games will process and confirm deletion within 30 days.`
        : `Solicitud de eliminación registrada (Ticket ${res.ticket}). DYLTEC Games procesará y confirmará el borrado en un plazo máximo de 30 días.`;
      form.reset();
    } else {
      feedback.className = 'notice err';
      feedback.textContent = `${en ? 'Could not submit request:' : 'No se pudo enviar la solicitud:'} ${res.error}`;
    }
  });
}

init();
