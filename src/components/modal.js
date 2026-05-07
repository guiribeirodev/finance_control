// ============================================================
// Modal — Componente genérico de modal
// ============================================================

let activeOverlay = null;

/**
 * Abre um modal.
 * @param {object} options
 * @param {string} options.title
 * @param {Function} options.renderBody — fn(bodyElement)
 * @param {Function} [options.onClose]
 * @param {Array} [options.footerButtons] — [{ label, className, onClick }]
 * @returns {{ close: Function, overlay: HTMLElement }}
 */
export function openModal({ title, renderBody, onClose, footerButtons = [] }) {
  // Fecha modal anterior se houver
  if (activeOverlay) closeModal();

  const overlay = document.createElement('div');
  overlay.className = 'modal-overlay';
  overlay.innerHTML = `
    <div class="modal">
      <div class="modal__header">
        <h2 class="modal__title">${title}</h2>
        <button class="modal__close" id="modal-close-btn" aria-label="Fechar">✕</button>
      </div>
      <div class="modal__body"></div>
      ${footerButtons.length ? '<div class="modal__footer"></div>' : ''}
    </div>
  `;

  const bodyEl = overlay.querySelector('.modal__body');
  if (renderBody) renderBody(bodyEl);

  // Footer buttons
  if (footerButtons.length) {
    const footerEl = overlay.querySelector('.modal__footer');
    footerButtons.forEach((btn) => {
      const button = document.createElement('button');
      button.className = `btn ${btn.className || ''}`;
      button.textContent = btn.label;
      button.addEventListener('click', () => {
        if (btn.onClick) btn.onClick();
      });
      footerEl.appendChild(button);
    });
  }

  document.body.appendChild(overlay);
  activeOverlay = overlay;

  // Animate in
  requestAnimationFrame(() => {
    overlay.classList.add('modal-overlay--active');
  });

  // Close handlers
  const close = () => closeModal(onClose);
  overlay.querySelector('#modal-close-btn').addEventListener('click', close);
  overlay.addEventListener('click', (e) => {
    if (e.target === overlay) close();
  });

  const handleEsc = (e) => {
    if (e.key === 'Escape') {
      close();
      document.removeEventListener('keydown', handleEsc);
    }
  };
  document.addEventListener('keydown', handleEsc);

  return { close, overlay };
}

export function closeModal(callback) {
  if (!activeOverlay) return;
  activeOverlay.classList.remove('modal-overlay--active');
  const el = activeOverlay;
  setTimeout(() => {
    el.remove();
    if (callback) callback();
  }, 250);
  activeOverlay = null;
}
