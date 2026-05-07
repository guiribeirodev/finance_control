// ============================================================
// Utils — Formatação, Datas, IDs
// ============================================================

/**
 * Gera um UUID v4 simples.
 */
export function generateId() {
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0;
    const v = c === 'x' ? r : (r & 0x3) | 0x8;
    return v.toString(16);
  });
}

/**
 * Formata valor em Real brasileiro.
 * @param {number} value
 * @returns {string} ex: "R$ 1.234,56"
 */
export function formatCurrency(value) {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value);
}

/**
 * Formata data ISO para exibição.
 * @param {string} isoDate
 * @returns {string} ex: "06/05/2026"
 */
export function formatDate(isoDate) {
  if (!isoDate) return '—';
  const d = new Date(isoDate + 'T00:00:00');
  return new Intl.DateTimeFormat('pt-BR').format(d);
}

/**
 * Retorna o nome do mês por extenso + ano.
 * @param {number} year
 * @param {number} month — 0-indexed
 * @returns {string} ex: "Maio de 2026"
 */
export function getMonthLabel(year, month) {
  const d = new Date(year, month, 1);
  const label = new Intl.DateTimeFormat('pt-BR', { month: 'long', year: 'numeric' }).format(d);
  return label.charAt(0).toUpperCase() + label.slice(1);
}

/**
 * Retorna { year, month } do mês atual.
 */
export function getCurrentMonth() {
  const now = new Date();
  return { year: now.getFullYear(), month: now.getMonth() };
}

/**
 * Dado um tipo de transação, retorna label em pt-BR.
 */
export function getTypeLabel(type) {
  const labels = {
    'one-time': 'Pontual',
    'installment': 'Parcelado',
    'recurring': 'Contínuo',
  };
  return labels[type] || type;
}

/**
 * Dado um tipo de transação, retorna emoji.
 */
export function getTypeEmoji(type) {
  const emojis = {
    'one-time': '📌',
    'installment': '📊',
    'recurring': '🔄',
  };
  return emojis[type] || '📋';
}

/**
 * Categorias padrão para despesas.
 */
export const EXPENSE_CATEGORIES = [
  'Alimentação',
  'Transporte',
  'Moradia',
  'Saúde',
  'Educação',
  'Lazer',
  'Assinaturas',
  'Vestuário',
  'Outros',
];

/**
 * Categorias padrão para ganhos.
 */
export const INCOME_CATEGORIES = [
  'Salário',
  'Freelance',
  'Investimentos',
  'Vendas',
  'Presentes',
  'Outros',
];

/**
 * Checa se uma transação é relevante para um dado mês.
 * @param {object} transaction
 * @param {number} year
 * @param {number} month — 0-indexed
 * @returns {{ relevant: boolean, installmentNumber?: number }}
 */
export function isRelevantForMonth(transaction, year, month) {
  const startDate = new Date(transaction.startDate + 'T00:00:00');
  const startYear = startDate.getFullYear();
  const startMonth = startDate.getMonth();

  // Meses desde o início
  const monthsDiff = (year - startYear) * 12 + (month - startMonth);

  if (transaction.type === 'one-time') {
    return { relevant: startYear === year && startMonth === month };
  }

  if (transaction.type === 'recurring') {
    // Relevante a partir do mês de início, sem fim
    return { relevant: monthsDiff >= 0 };
  }

  if (transaction.type === 'installment') {
    const totalInstallments = transaction.installments || 1;
    if (monthsDiff >= 0 && monthsDiff < totalInstallments) {
      return { relevant: true, installmentNumber: monthsDiff + 1 };
    }
    return { relevant: false };
  }

  return { relevant: false };
}
