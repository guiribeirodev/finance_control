// ============================================================
// Transaction List — Lista reutilizável de transações
// ============================================================
import { formatCurrency, formatDate, getTypeLabel, getTypeEmoji } from '../utils.js';

/**
 * Renderiza uma lista de transações.
 * @param {HTMLElement} container
 * @param {object} options
 * @param {Array} options.items — transações filtradas
 * @param {'expense'|'income'} options.kind
 * @param {Function} options.onEdit — fn(item)
 * @param {Function} options.onDelete — fn(item)
 * @param {number} [options.year] — ano de referência (para mostrar parcela)
 * @param {number} [options.month] — mês de referência
 */
export function renderTransactionList(container, { items, kind, onEdit, onDelete, year, month }) {
  if (!items.length) {
    container.innerHTML = `
      <div class="empty-state animate-fade-in">
        <div class="empty-state__icon">${kind === 'expense' ? '💸' : '💰'}</div>
        <p class="empty-state__text">
          Nenhum${kind === 'expense' ? 'a despesa' : ' ganho'} encontrado${kind === 'expense' ? 'a' : ''}.
          Clique no botão acima para adicionar.
        </p>
      </div>
    `;
    return;
  }

  const listEl = document.createElement('div');
  listEl.className = 'transaction-list stagger';

  items.forEach((item) => {
    const itemEl = document.createElement('div');
    itemEl.className = 'transaction-item animate-slide-up';

    const iconClass = kind === 'expense' ? 'transaction-item__icon--expense' : 'transaction-item__icon--income';
    const amountClass = kind === 'expense' ? 'transaction-item__amount--expense' : 'transaction-item__amount--income';
    const prefix = kind === 'expense' ? '−' : '+';

    // Parcela info
    let installmentInfo = '';
    if (item.type === 'installment' && item.installments) {
      if (year !== undefined && month !== undefined) {
        const startDate = new Date(item.startDate + 'T00:00:00');
        const monthsDiff = (year - startDate.getFullYear()) * 12 + (month - startDate.getMonth());
        const currentInstallment = monthsDiff + 1;
        installmentInfo = ` · ${currentInstallment}/${item.installments}`;
      } else {
        installmentInfo = ` · ${item.installments}x`;
      }
    }

    itemEl.innerHTML = `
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
      <div class="transaction-item__actions">
        <button class="btn btn--ghost btn--icon edit-btn" title="Editar" aria-label="Editar">✏️</button>
        <button class="btn btn--ghost btn--icon delete-btn" title="Excluir" aria-label="Excluir">🗑️</button>
      </div>
    `;

    itemEl.querySelector('.edit-btn').addEventListener('click', () => onEdit(item));
    itemEl.querySelector('.delete-btn').addEventListener('click', () => onDelete(item));

    listEl.appendChild(itemEl);
  });

  container.innerHTML = '';
  container.appendChild(listEl);
}
