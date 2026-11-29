import { describe, it, expect } from 'vitest';
import { formatDate, sortExpensesByDateDesc } from './date';

describe('formatDate', () => {
  it('преобразует ISO-дату в «дд.мм.гггг»', () => {
    expect(formatDate('2026-10-12')).toBe('12.10.2026');
  });
});

describe('sortExpensesByDateDesc', () => {
  it('сортирует операции по дате, новые сверху', () => {
    const expenses = [
      { id: 'a', date: '2026-01-05' },
      { id: 'b', date: '2026-03-01' },
      { id: 'c', date: '2025-12-31' },
    ];

    expect(sortExpensesByDateDesc(expenses).map((e) => e.id)).toEqual(['b', 'a', 'c']);
  });

  it('не мутирует исходный массив', () => {
    const expenses = [
      { id: 'a', date: '2026-01-05' },
      { id: 'b', date: '2026-03-01' },
    ];

    sortExpensesByDateDesc(expenses);

    expect(expenses.map((e) => e.id)).toEqual(['a', 'b']);
  });
});
