// ============================================================
// Store — Gerenciamento de estado via localStorage
// ============================================================
import { generateId } from './utils.js';

const STORAGE_KEY = 'fincontrol_data';

function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.error('Erro ao carregar dados:', e);
  }
  return { expenses: [], incomes: [] };
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {
    console.error('Erro ao salvar dados:', e);
  }
}

// --- Expenses ---

export function getExpenses() {
  return loadData().expenses;
}

export function addExpense(expense) {
  const data = loadData();
  const newExpense = {
    ...expense,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  data.expenses.push(newExpense);
  saveData(data);
  return newExpense;
}

export function updateExpense(id, updates) {
  const data = loadData();
  const idx = data.expenses.findIndex((e) => e.id === id);
  if (idx === -1) return null;
  data.expenses[idx] = { ...data.expenses[idx], ...updates };
  saveData(data);
  return data.expenses[idx];
}

export function deleteExpense(id) {
  const data = loadData();
  data.expenses = data.expenses.filter((e) => e.id !== id);
  saveData(data);
}

// --- Incomes ---

export function getIncomes() {
  return loadData().incomes;
}

export function addIncome(income) {
  const data = loadData();
  const newIncome = {
    ...income,
    id: generateId(),
    createdAt: new Date().toISOString(),
  };
  data.incomes.push(newIncome);
  saveData(data);
  return newIncome;
}

export function updateIncome(id, updates) {
  const data = loadData();
  const idx = data.incomes.findIndex((i) => i.id === id);
  if (idx === -1) return null;
  data.incomes[idx] = { ...data.incomes[idx], ...updates };
  saveData(data);
  return data.incomes[idx];
}

export function deleteIncome(id) {
  const data = loadData();
  data.incomes = data.incomes.filter((i) => i.id !== id);
  saveData(data);
}

// --- Helpers ---

export function clearAllData() {
  localStorage.removeItem(STORAGE_KEY);
}
