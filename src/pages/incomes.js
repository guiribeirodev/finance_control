// ============================================================
// Incomes Page
// ============================================================
import { getIncomes, addIncome, updateIncome, deleteIncome } from '../store.js';
import { openModal, closeModal } from '../components/modal.js';
import { renderTransactionForm } from '../components/transaction-form.js';
import { renderTransactionList } from '../components/transaction-list.js';
import { getCurrentMonth, getMonthLabel, isRelevantForMonth } from '../utils.js';

let viewYear, viewMonth;

export function renderIncomes(container) {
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
          <h1 class="page-header__title">Ganhos</h1>
          <p class="page-header__subtitle">Gerencie suas fontes de receita</p>
        </div>
        <div style="display:flex; align-items:center; gap:var(--space-md);">
          <div class="month-nav">
            <button class="month-nav__btn" id="inc-prev-month" aria-label="Mês anterior">◀</button>
            <span class="month-nav__label" id="inc-month-label">${getMonthLabel(viewYear, viewMonth)}</span>
            <button class="month-nav__btn" id="inc-next-month" aria-label="Próximo mês">▶</button>
          </div>
          <button class="btn btn--success" id="inc-add-btn">+ Novo Ganho</button>
        </div>
      </div>

      <div class="filters" id="inc-filters">
        <button class="filter-chip filter-chip--active" data-filter="all">Todos</button>
        <button class="filter-chip" data-filter="one-time">📌 Pontuais</button>
        <button class="filter-chip" data-filter="installment">📊 Parcelados</button>
        <button class="filter-chip" data-filter="recurring">🔄 Contínuos</button>
      </div>

      <div id="inc-list-container"></div>
    </div>
  `;

  let activeFilter = 'all';

  function refresh() {
    const incomes = getIncomes();
    const monthIncomes = incomes.filter((i) => isRelevantForMonth(i, viewYear, viewMonth).relevant);
    const filtered = activeFilter === 'all' ? monthIncomes : monthIncomes.filter((i) => i.type === activeFilter);

    const listContainer = container.querySelector('#inc-list-container');
    renderTransactionList(listContainer, {
      items: filtered,
      kind: 'income',
      year: viewYear,
      month: viewMonth,
      onEdit: (item) => openEditModal(item, container),
      onDelete: (item) => openDeleteConfirm(item, container),
    });
  }

  // Month navigation
  container.querySelector('#inc-prev-month').addEventListener('click', () => {
    viewMonth--;
    if (viewMonth < 0) { viewMonth = 11; viewYear--; }
    container.querySelector('#inc-month-label').textContent = getMonthLabel(viewYear, viewMonth);
    refresh();
  });

  container.querySelector('#inc-next-month').addEventListener('click', () => {
    viewMonth++;
    if (viewMonth > 11) { viewMonth = 0; viewYear++; }
    container.querySelector('#inc-month-label').textContent = getMonthLabel(viewYear, viewMonth);
    refresh();
  });

  // Add button
  container.querySelector('#inc-add-btn').addEventListener('click', () => {
    openAddModal(container);
  });

  // Filters
  container.querySelector('#inc-filters').addEventListener('click', (e) => {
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
    title: 'Novo Ganho',
    renderBody: (bodyEl) => {
      renderTransactionForm(bodyEl, {
        kind: 'income',
        onSubmit: (formData) => {
          addIncome(formData);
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
    title: 'Editar Ganho',
    renderBody: (bodyEl) => {
      renderTransactionForm(bodyEl, {
        kind: 'income',
        data: item,
        onSubmit: (formData) => {
          updateIncome(item.id, formData);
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
    title: 'Excluir Ganho',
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
          deleteIncome(item.id);
          close();
          renderPage(pageContainer);
        },
      },
    ],
  });
}
