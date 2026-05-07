// ============================================================
// Dashboard Page
// ============================================================
import { getExpenses, getIncomes } from '../store.js';
import {
  formatCurrency,
  getCurrentMonth,
  getMonthLabel,
  isRelevantForMonth,
  getTypeLabel,
  getTypeEmoji,
  formatDate,
} from '../utils.js';

export function renderDashboard(container) {
  const { year, month } = getCurrentMonth();
  const expenses = getExpenses();
  const incomes = getIncomes();

  // Filtra transações relevantes para o mês atual
  const monthExpenses = expenses.filter((e) => isRelevantForMonth(e, year, month).relevant);
  const monthIncomes = incomes.filter((i) => isRelevantForMonth(i, year, month).relevant);

  const totalExpenses = monthExpenses.reduce((sum, e) => sum + e.amount, 0);
  const totalIncomes = monthIncomes.reduce((sum, i) => sum + i.amount, 0);
  const balance = totalIncomes - totalExpenses;

  const balanceColor = balance >= 0 ? 'green' : 'red';
  const balanceClass = balance >= 0 ? 'card__value--green' : 'card__value--red';

  // Últimas transações (combinadas, ordenadas por data)
  const recentItems = [
    ...monthExpenses.map((e) => ({ ...e, _kind: 'expense' })),
    ...monthIncomes.map((i) => ({ ...i, _kind: 'income' })),
  ]
    .sort((a, b) => new Date(b.startDate) - new Date(a.startDate))
    .slice(0, 8);

  container.innerHTML = `
    <div class="animate-fade-in">
      <div class="page-header">
        <div>
          <h1 class="page-header__title">Dashboard</h1>
          <p class="page-header__subtitle">${getMonthLabel(year, month)}</p>
        </div>
      </div>

      <div class="stats-grid stagger">
        <div class="card card--stat card--green animate-slide-up">
          <div class="card__icon">📈</div>
          <div class="card__label">Total de Ganhos</div>
          <div class="card__value card__value--green">${formatCurrency(totalIncomes)}</div>
        </div>
        <div class="card card--stat card--red animate-slide-up">
          <div class="card__icon">📉</div>
          <div class="card__label">Total de Despesas</div>
          <div class="card__value card__value--red">${formatCurrency(totalExpenses)}</div>
        </div>
        <div class="card card--stat card--${balanceColor} animate-slide-up">
          <div class="card__icon">${balance >= 0 ? '✅' : '⚠️'}</div>
          <div class="card__label">Saldo do Mês</div>
          <div class="card__value ${balanceClass}">${formatCurrency(balance)}</div>
        </div>
      </div>

      <div class="section">
        <div class="section__header">
          <h2 class="section__title">Últimos Lançamentos</h2>
        </div>
        <div id="dashboard-recent"></div>
      </div>
    </div>
  `;

  const recentContainer = container.querySelector('#dashboard-recent');

  if (!recentItems.length) {
    recentContainer.innerHTML = `
      <div class="empty-state animate-fade-in">
        <div class="empty-state__icon">📋</div>
        <p class="empty-state__text">Nenhum lançamento neste mês. Comece adicionando uma despesa ou ganho!</p>
      </div>
    `;
    return;
  }

  const listEl = document.createElement('div');
  listEl.className = 'transaction-list stagger';

  recentItems.forEach((item) => {
    const isExpense = item._kind === 'expense';
    const iconClass = isExpense ? 'transaction-item__icon--expense' : 'transaction-item__icon--income';
    const amountClass = isExpense ? 'transaction-item__amount--expense' : 'transaction-item__amount--income';
    const prefix = isExpense ? '−' : '+';

    let installmentInfo = '';
    if (item.type === 'installment' && item.installments) {
      const result = isRelevantForMonth(item, year, month);
      if (result.installmentNumber) {
        installmentInfo = ` · ${result.installmentNumber}/${item.installments}`;
      }
    }

    const el = document.createElement('div');
    el.className = 'transaction-item animate-slide-up';
    el.innerHTML = `
      <div class="transaction-item__icon ${iconClass}">
        ${getTypeEmoji(item.type)}
      </div>
      <div class="transaction-item__info">
        <div class="transaction-item__description">${item.description}</div>
        <div class="transaction-item__meta">
          <span class="badge badge--${item.type}">${getTypeLabel(item.type)}${installmentInfo}</span>
          <span>${item.category}</span>
          <span>${formatDate(item.startDate)}</span>
        </div>
      </div>
      <div class="transaction-item__amount ${amountClass}">
        ${prefix} ${formatCurrency(item.amount)}
      </div>
    `;
    listEl.appendChild(el);
  });

  recentContainer.appendChild(listEl);
}
