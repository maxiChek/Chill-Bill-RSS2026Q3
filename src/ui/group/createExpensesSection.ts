import type { Group } from '../../models/types';
import { formatMoney } from '../../domain/money';
import { formatDate, sortExpensesByDateDesc } from '../../domain/date';
import { getMemberName } from '../helpers/members';
import { appendOrEmpty } from '../helpers/list';

type ExpensesSectionHandlers = {
  onAddOperation: () => void;
  onDeleteOperation: (expenseId: string) => void;
};

export function createExpensesSection(
  group: Group,
  { onAddOperation, onDeleteOperation }: ExpensesSectionHandlers,
) {
  const expensesSection = document.createElement('section');
  expensesSection.className = 'expenses-section';

  const expensesHeading = document.createElement('h2');
  expensesHeading.textContent = 'Операции';

  const addOperationButton = document.createElement('button');
  addOperationButton.type = 'button';
  addOperationButton.textContent = '➕';
  addOperationButton.ariaLabel = 'Добавить операцию';
  addOperationButton.title = 'Добавить операцию';
  addOperationButton.addEventListener('click', onAddOperation);

  const expensesHeader = document.createElement('div');
  expensesHeader.className = 'expenses-header';
  expensesHeader.append(expensesHeading, addOperationButton);

  const expensesWrapper = document.createElement('div');
  expensesWrapper.className = 'expenses-wrapper';

  const expensesElements = sortExpensesByDateDesc(group.expenses).map((e) => {
    const expense = document.createElement('div');
    expense.className = 'expense';

    const expenseTitle = document.createElement('p');
    expenseTitle.textContent = `${e.name}`;

    const expenseDate = document.createElement('span');
    expenseDate.className = 'expense-date';
    expenseDate.textContent = ` / ${formatDate(e.date)}`;

    expenseTitle.append(expenseDate);

    const expenseButtons = document.createElement('div');
    expenseButtons.className = 'expense-buttons';

    const editExpenseButton = document.createElement('button');
    editExpenseButton.type = 'button';
    editExpenseButton.textContent = '✏️';
    editExpenseButton.ariaLabel = `Редактировать операцию: ${e.name}`;
    editExpenseButton.title = `Редактировать операцию: ${e.name}`;

    const deleteExpenseButton = document.createElement('button');
    deleteExpenseButton.type = 'button';
    deleteExpenseButton.textContent = '❌';
    deleteExpenseButton.ariaLabel = `Удалить операцию: ${e.name}`;
    deleteExpenseButton.title = `Удалить операцию: ${e.name}`;
    deleteExpenseButton.addEventListener('click', () => onDeleteOperation(e.id));

    expenseButtons.append(editExpenseButton, deleteExpenseButton);

    const expenseHeader = document.createElement('div');
    expenseHeader.className = 'expense-header';
    expenseHeader.append(expenseTitle, expenseButtons);

    const expenseTotal = document.createElement('p');
    expenseTotal.className = 'expense-total';
    expenseTotal.textContent = formatMoney(e.total);

    const expensePayer = document.createElement('p');
    expensePayer.textContent = `Оплатил: ${getMemberName(group.members, e.paidById)}`;

    const expenseDebtors = document.createElement('p');
    expenseDebtors.textContent = `Должники: ${e.splits
      .map((split) => {
        const debtor = getMemberName(group.members, split.memberId);
        return `${debtor} (${formatMoney(split.amount)})`;
      })
      .join(', ')}`;

    expense.append(expenseHeader, expenseTotal, expensePayer, expenseDebtors);
    return expense;
  });

  appendOrEmpty(expensesWrapper, expensesElements, 'Пока никто ни за что не платил.');

  expensesSection.append(expensesHeader, expensesWrapper);
  return expensesSection;
}
