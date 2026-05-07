// ============================================================
// Expenses Page
// ============================================================
import { getExpenses, addExpense, updateExpense, deleteExpense } from '../store.js';
import { openModal, closeModal } from '../components/modal.js';
import { renderTransactionForm } from '../components/transaction-form.js';
import { renderTransactionList } from '../components/transaction-list.js';
import { getCurrentMonth, getMonthLabel, isRelevantForMonth } from '../utils.js';

let viewYear, viewMonth;

export function renderExpenses(container) {
  const current = getCurrentMonth();
  if (viewYear === undefined) {
    viewYear = current.year;
    viewMonth = current.month;
  }

  renderPage(container);
}

function renderPage(container) {
  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-header__title">Despesas</h1>
          <p class="page-header__subtitle">Gerencie suas despesas mensais</p>
        </div>
        <div style="display:flex; align-items:center; gap:var(--space-md);">
          <div class="month-nav">
            <button class="month-nav__btn" id="exp-prev-month" aria-label="Mês anterior">◀</button>
            <span class="month-nav__label" id="exp-month-label">${getMonthLabel(viewYear, viewMonth)}</span>
            <button class="month-nav__btn" id="exp-next-month" aria-label="Próximo mês">▶</button>
          </div>
          <button class="btn btn--primary" id="exp-add-btn">+ Nova Despesa</button>
        </div>
      </div>

      <div class="filters" id="exp-filters">
        <button class="filter-chip filter-chip--active" data-filter="all">Todas</button>
        <button class="filter-chip" data-filter="one-time">📌 Pontuais</button>
        <button class="filter-chip" data-filter="installment">📊 Parceladas</button>
        <button class="filter-chip" data-filter="recurring">🔄 Contínuas</button>
      </div>

      <div id="exp-list-container"></div>
    </div>
  `;

  let activeFilter = 'all';

  function refresh() {
    const expenses = getExpenses();
    const monthExpenses = expenses.filter((e) => isRelevantForMonth(e, viewYear, viewMonth).relevant);
    const filtered = activeFilter === 'all' ? monthExpenses : monthExpenses.filter((e) => e.type === activeFilter);

    const listContainer = container.querySelector('#exp-list-container');
    renderTransactionList(listContainer, {
      items: filtered,
      kind: 'expense',
      year: viewYear,
      month: viewMonth,
      onEdit: (item) => openEditModal(item, container),
      onDelete: (item) => openDeleteConfirm(item, container),
    });
  }

  // Month navigation
  container.querySelector('#exp-prev-month').addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    container.querySelector('#exp-month-label').textContent = getMonthLabel(viewYear, viewMonth);
    refresh();
  });

  container.querySelector('#exp-next-month').addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    container.querySelector('#exp-month-label').textContent = getMonthLabel(viewYear, viewMonth);
    refresh();
  });

  // Add button
  container.querySelector('#exp-add-btn').addEventListener('click', () => {
    openAddModal(container);
  });

  // Filters
  container.querySelector('#exp-filters').addEventListener('click', (e) => {
    const chip = e.target.closest('.filter-chip');
    if (!chip) return;
    container.querySelectorAll('.filter-chip').forEach((c) => c.classList.remove('filter-chip--active'));
    chip.classList.add('filter-chip--active');
    activeFilter = chip.dataset.filter;
    refresh();
  });

  refresh();
}

function openAddModal(pageContainer) {
  const { close } = openModal({
    title: 'Nova Despesa',
    renderBody: (bodyEl) => {
      renderTransactionForm(bodyEl, {
        kind: 'expense',
        onSubmit: (formData) => {
          addExpense(formData);
          close();
          renderPage(pageContainer);
        },
        onCancel: () => close(),
      });
    },
  });
}

function openEditModal(item, pageContainer) {
  const { close } = openModal({
    title: 'Editar Despesa',
    renderBody: (bodyEl) => {
      renderTransactionForm(bodyEl, {
        kind: 'expense',
        data: item,
        onSubmit: (formData) => {
          updateExpense(item.id, formData);
          close();
          renderPage(pageContainer);
        },
        onCancel: () => close(),
      });
    },
  });
}

function openDeleteConfirm(item, pageContainer) {
  const { close } = openModal({
    title: 'Excluir Despesa',
    renderBody: (bodyEl) => {
      bodyEl.innerHTML = `
        <div class="confirm-dialog__message">
          Tem certeza que deseja excluir <strong>"${item.description}"</strong>?<br/>
          Esta ação não pode ser desfeita.
        </div>
      `;
    },
    footerButtons: [
      { label: 'Cancelar', className: 'btn--ghost', onClick: () => close() },
      {
        label: 'Excluir',
        className: 'btn--danger',
        onClick: () => {
          deleteExpense(item.id);
          close();
          renderPage(pageContainer);
        },
      },
    ],
  });
}
