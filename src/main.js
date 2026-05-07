// ============================================================
// Main — App Bootstrap
// ============================================================
import './styles/index.css';
import { registerRoute, initRouter, navigateTo } from './router.js';
import { renderDashboard } from './pages/dashboard.js';
import { renderExpenses } from './pages/expenses.js';
import { renderIncomes } from './pages/incomes.js';

function init() {
  const app = document.getElementById('app');

  // Render layout
  app.innerHTML = `
    <aside class="sidebar" id="sidebar">
      <div class="sidebar__brand">
        <div class="sidebar__logo">💰</div>
        <div>
          <div class="sidebar__title">FinControl</div>
          <div class="sidebar__subtitle">Controle Financeiro</div>
        </div>
      </div>
      <nav class="sidebar__nav">
        <a class="sidebar__link" data-route="/dashboard" href="#/dashboard">
          <span class="sidebar__link-icon">📊</span>
          Dashboard
        </a>
        <a class="sidebar__link" data-route="/despesas" href="#/despesas">
          <span class="sidebar__link-icon">💸</span>
          Despesas
        </a>
        <a class="sidebar__link" data-route="/ganhos" href="#/ganhos">
          <span class="sidebar__link-icon">💰</span>
          Ganhos
        </a>
      </nav>
    </aside>

    <main class="main-content" id="page-content"></main>

    <button class="mobile-menu-btn" id="mobile-menu-btn" aria-label="Menu">☰</button>
  `;

  // Register routes
  const content = document.getElementById('page-content');
  registerRoute('/dashboard', renderDashboard);
  registerRoute('/despesas', renderExpenses);
  registerRoute('/ganhos', renderIncomes);

  // Init router
  initRouter(content, '/dashboard');

  // Mobile menu toggle
  const sidebar = document.getElementById('sidebar');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  mobileBtn.addEventListener('click', () => {
    sidebar.classList.toggle('sidebar--open');
  });

  // Close sidebar when clicking a link (mobile)
  sidebar.querySelectorAll('.sidebar__link').forEach((link) => {
    link.addEventListener('click', () => {
      sidebar.classList.remove('sidebar--open');
    });
  });
}

// Boot
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
