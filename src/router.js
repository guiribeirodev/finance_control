// ============================================================
// Router — SPA hash-based routing
// ============================================================

const routes = {};
let currentRoute = null;
let contentEl = null;

/**
 * Registra uma rota.
 * @param {string} path — ex: '/dashboard'
 * @param {Function} handler — fn(containerElement)
 */
export function registerRoute(path, handler) {
  routes[path] = handler;
}

/**
 * Inicializa o router.
 * @param {HTMLElement} container — elemento onde as páginas são renderizadas
 * @param {string} defaultRoute — rota padrão
 */
export function initRouter(container, defaultRoute = '/dashboard') {
  contentEl = container;

  window.addEventListener('hashchange', () => {
    handleRoute();
  });

  // Se não tem hash, redireciona para a rota padrão
  if (!window.location.hash || window.location.hash === '#') {
    window.location.hash = '#' + defaultRoute;
  } else {
    handleRoute();
  }
}

/**
 * Navega para uma rota.
 * @param {string} path
 */
export function navigateTo(path) {
  window.location.hash = '#' + path;
}

/**
 * Retorna a rota atual.
 */
export function getCurrentRoute() {
  return currentRoute;
}

function handleRoute() {
  const hash = window.location.hash.slice(1) || '/dashboard';
  const handler = routes[hash];

  if (handler && contentEl) {
    currentRoute = hash;
    contentEl.innerHTML = '';
    handler(contentEl);
    updateActiveLink(hash);
  }
}

function updateActiveLink(path) {
  document.querySelectorAll('.sidebar__link').forEach((link) => {
    const href = link.getAttribute('data-route');
    if (href === path) {
      link.classList.add('sidebar__link--active');
    } else {
      link.classList.remove('sidebar__link--active');
    }
  });
}
