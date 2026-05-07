// ============================================================
// Transaction Form — Formulário reutilizável
// ============================================================
import { EXPENSE_CATEGORIES, INCOME_CATEGORIES } from '../utils.js';

/**
 * Renderiza o formulário de transação dentro de um container.
 * @param {HTMLElement} container
 * @param {object} options
 * @param {'expense'|'income'} options.kind
 * @param {object} [options.data] — dados para edição
 * @param {Function} options.onSubmit — fn(formData)
 * @param {Function} options.onCancel
 */
export function renderTransactionForm(container, { kind, data = null, onSubmit, onCancel }) {
  const categories = kind === 'expense' ? EXPENSE_CATEGORIES : INCOME_CATEGORIES;
  const isEdit = !!data;

  const currentType = data?.type || 'one-time';

  container.innerHTML = `
    <form id="transaction-form" autocomplete="off">
      <div class="form-group">
        <label class="form-group__label">Descrição</label>
        <input class="form-group__input" type="text" id="tf-description"
               placeholder="Ex: ${kind === 'expense' ? 'Aluguel do apartamento' : 'Salário mensal'}"
               value="${data?.description || ''}" required />
      </div>

      <div class="form-group">
        <label class="form-group__label">Valor (R$)</label>
        <input class="form-group__input" type="number" id="tf-amount"
               placeholder="0,00" step="0.01" min="0.01"
               value="${data?.amount || ''}" required />
      </div>

      <div class="form-group">
        <label class="form-group__label">Categoria</label>
        <select class="form-group__input" id="tf-category" required>
          ${categories.map((c) => `<option value="${c}" ${data?.category === c ? 'selected' : ''}>${c}</option>`).join('')}
        </select>
      </div>

      <div class="form-group">
        <label class="form-group__label">Modalidade</label>
        <div class="type-selector">
          <div class="type-selector__option">
            <input class="type-selector__input" type="radio" name="tf-type" id="tf-type-onetime" value="one-time" ${currentType === 'one-time' ? 'checked' : ''} />
            <label class="type-selector__label" for="tf-type-onetime">
              <span class="type-selector__emoji">📌</span>
              Pontual
            </label>
          </div>
          <div class="type-selector__option">
            <input class="type-selector__input" type="radio" name="tf-type" id="tf-type-installment" value="installment" ${currentType === 'installment' ? 'checked' : ''} />
            <label class="type-selector__label" for="tf-type-installment">
              <span class="type-selector__emoji">📊</span>
              Parcelado
            </label>
          </div>
          <div class="type-selector__option">
            <input class="type-selector__input" type="radio" name="tf-type" id="tf-type-recurring" value="recurring" ${currentType === 'recurring' ? 'checked' : ''} />
            <label class="type-selector__label" for="tf-type-recurring">
              <span class="type-selector__emoji">🔄</span>
              Contínuo
            </label>
          </div>
        </div>
      </div>

      <div class="form-group" id="tf-installments-group" style="display:${currentType === 'installment' ? 'flex' : 'none'}">
        <label class="form-group__label">Número de Parcelas</label>
        <input class="form-group__input" type="number" id="tf-installments"
               placeholder="Ex: 12" min="2" max="360"
               value="${data?.installments || ''}" />
      </div>

      <div class="form-group">
        <label class="form-group__label">Data de Início</label>
        <input class="form-group__input" type="date" id="tf-start-date"
               value="${data?.startDate || new Date().toISOString().slice(0, 10)}" required />
      </div>

      <div style="display:flex; justify-content:flex-end; gap:8px; margin-top:var(--space-lg);">
        <button type="button" class="btn btn--ghost" id="tf-cancel-btn">Cancelar</button>
        <button type="submit" class="btn ${kind === 'expense' ? 'btn--danger' : 'btn--success'}">
          ${isEdit ? 'Salvar' : 'Adicionar'}
        </button>
      </div>
    </form>
  `;

  // Toggle installments field
  const typeRadios = container.querySelectorAll('input[name="tf-type"]');
  const installmentsGroup = container.querySelector('#tf-installments-group');
  typeRadios.forEach((radio) => {
    radio.addEventListener('change', () => {
      installmentsGroup.style.display = radio.value === 'installment' ? 'flex' : 'none';
    });
  });

  // Cancel
  container.querySelector('#tf-cancel-btn').addEventListener('click', () => {
    if (onCancel) onCancel();
  });

  // Submit
  container.querySelector('#transaction-form').addEventListener('submit', (e) => {
    e.preventDefault();

    const type = container.querySelector('input[name="tf-type"]:checked').value;
    const installments = type === 'installment'
      ? parseInt(container.querySelector('#tf-installments').value, 10)
      : null;

    if (type === 'installment' && (!installments || installments < 2)) {
      container.querySelector('#tf-installments').focus();
      return;
    }

    const formData = {
      description: container.querySelector('#tf-description').value.trim(),
      amount: parseFloat(container.querySelector('#tf-amount').value),
      category: container.querySelector('#tf-category').value,
      type,
      installments,
      startDate: container.querySelector('#tf-start-date').value,
    };

    if (onSubmit) onSubmit(formData);
  });
}
