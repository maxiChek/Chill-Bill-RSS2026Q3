export function formatDate(isoDate: string): string {
  return isoDate.split('-').reverse().join('.');
}

export function sortExpensesByDateDesc<T extends { date: string }>(expenses: T[]): T[] {
  return [...expenses].sort((a, b) => (a.date < b.date ? 1 : a.date > b.date ? -1 : 0));
}
