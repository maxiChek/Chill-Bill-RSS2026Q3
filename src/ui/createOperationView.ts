import { createTextField, createLabel } from './helpers/fields';
import type { Member, Expense, ExpenseSplit } from '../models/types';
import { buildEqualSplits } from '../domain/split';
import { toKopecks } from '../domain/money';
import { moneySettings } from '../settings';
import { openAlertDialog } from './helpers/dialog';

type CreateOperationViewHandlers = {
  onSubmit: (expense: Expense) => void;
  onCancel: () => void;
};

export function createOperationView(
  members: Member[],
  { onSubmit, onCancel }: CreateOperationViewHandlers,
) {
  const container = document.createElement('div');
  container.className = 'container';

  const heading = document.createElement('h1');
  heading.textContent = 'Новая операция';

  const form = document.createElement('form');
  form.className = 'create-operation-form';

  // --- Базовые поля ---
  const nameLabel = createLabel('Название операции', 'operation-name');
  const nameInput = createTextField('operation-name', 'Ужин в ресторане');

  const dateLabel = createLabel('Дата', 'operation-date');
  const dateInput = createTextField('operation-date');
  dateInput.type = 'date';
  dateInput.valueAsDate = new Date();
  const payerSelect = document.createElement('select');
  payerSelect.id = 'payer-select';
  const payerLabel = createLabel('Кто платит', 'payer-select');

  members.forEach((member) => {
    const option = document.createElement('option');
    option.value = member.id;
    option.textContent = member.name;
    payerSelect.append(option);
  });

  const amountLabel = createLabel('Сумма', 'operation-amount');
  const amountInput = createTextField('operation-amount', '120');
  amountInput.type = 'number';
  amountInput.step = '0.01';
  const currency = document.createElement('span');
  currency.textContent = moneySettings.symbol;
  const amountWrapper = document.createElement('div');
  amountWrapper.className = 'operation-total';
  amountWrapper.append(amountInput, currency);

  // --- Секция разделения (За кого платит) ---
  const creditorHeader = document.createElement('div');
  creditorHeader.className = 'creditor-header';

  const splitsTitle = document.createElement('h3');
  splitsTitle.textContent = 'За кого платит';

  const splitControls = document.createElement('div');
  splitControls.className = 'split-buttons';
  const addSplitBtn = document.createElement('button');
  addSplitBtn.type = 'button';
  addSplitBtn.textContent = '+';
  addSplitBtn.ariaLabel = 'Добавить строку разделения';
  addSplitBtn.title = 'Добавить строку разделения';

  const equalSplitBtn = document.createElement('button');
  equalSplitBtn.type = 'button';
  equalSplitBtn.textContent = 'Разделить на всех';

  splitControls.append(equalSplitBtn, addSplitBtn);
  creditorHeader.append(splitsTitle, splitControls);

  const splitsContainer = document.createElement('div');
  splitsContainer.className = 'splits-container';

  // Локальное состояние для строк разделения (UI-уровень)
  // потом вынести в отдельный стейт, но для вьюхи сойдет
  let currentSplits: { memberId: string; amount: string }[] = [];

  const recalcTotalFromSplits = () => {
    const total = currentSplits.reduce((acc, s) => {
      return acc + toKopecks(Number(s.amount) || 0);
    }, 0);
    amountInput.value = (total / moneySettings.minorUnitsPerMajorUnit).toString();
  };

  const renderSplits = () => {
    splitsContainer.replaceChildren(); // Очищаем

    currentSplits.forEach((split, index) => {
      const row = document.createElement('div');
      row.className = 'split-row';

      const select = document.createElement('select');
      const selectedIds = currentSplits
        .filter((_, i) => i !== index) // Исключаем текущую строку
        .map((s) => s.memberId);
      members.forEach((m) => {
        if (!selectedIds.includes(m.id) || m.id === split.memberId) {
          const opt = document.createElement('option');
          opt.value = m.id;
          opt.textContent = m.name;
          if (m.id === split.memberId) opt.selected = true;
          select.append(opt);
        }
      });
      // Сохраняем выбор при изменении
      select.addEventListener('change', (e) => {
        currentSplits[index].memberId = (e.target as HTMLSelectElement).value;
        renderSplits();
      });

      const input = document.createElement('input');
      input.type = 'number';
      input.step = '0.01';
      input.placeholder = 'Сумма';
      input.value = split.amount;
      // Сохраняем ввод
      input.addEventListener('input', (e) => {
        currentSplits[index].amount = (e.target as HTMLInputElement).value;

        const total = currentSplits.reduce((acc, s) => {
          return acc + toKopecks(Number(s.amount) || 0);
        }, 0);

        amountInput.value = (total / moneySettings.minorUnitsPerMajorUnit).toString();
      });

      const deleteBtn = document.createElement('button');
      deleteBtn.type = 'button';
      deleteBtn.textContent = '❌';
      deleteBtn.ariaLabel = 'Удалить строку разделения';
      deleteBtn.title = 'Удалить строку разделения';
      deleteBtn.addEventListener('click', () => {
        currentSplits = currentSplits.filter((_, i) => i !== index);
        recalcTotalFromSplits();
        renderSplits();
      });

      row.append(select, input, deleteBtn);
      splitsContainer.append(row);
    });
  };

  addSplitBtn.addEventListener('click', () => {
    if (members.length === 0) return;
    if (currentSplits.length >= members.length) return;

    const used = new Set(currentSplits.map((s) => s.memberId));
    const free = members.find((m) => !used.has(m.id));
    if (!free) return;

    currentSplits.push({ memberId: free.id, amount: '' });
    renderSplits();
  });

  equalSplitBtn.addEventListener('click', () => {
    const totalKopecks = toKopecks(Number(amountInput.value));

    if (isNaN(totalKopecks) || totalKopecks <= 0) {
      // пустые строки для всех
      currentSplits = members.map((m) => ({ memberId: m.id, amount: '' }));
    } else {
      // считаем поровну
      const splitsInKopecks = buildEqualSplits(
        totalKopecks,
        members.map((m) => m.id),
      );

      currentSplits = splitsInKopecks.map((s) => ({
        memberId: s.memberId,
        amount: (s.amount / moneySettings.minorUnitsPerMajorUnit).toString(),
      }));
    }

    renderSplits();
  });

  // --- Комментарий ---
  const commentLabel = createLabel('Комментарий', 'operation-comment');
  const commentInput = document.createElement('textarea');
  commentInput.id = 'operation-comment';
  commentInput.rows = 3;

  // --- Кнопки управления ---
  const buttons = document.createElement('div');
  buttons.className = 'buttons-wrapper';

  const submitButton = document.createElement('button');
  submitButton.type = 'submit';
  submitButton.textContent = 'Добавить';

  const cancelButton = document.createElement('button');
  cancelButton.type = 'button';
  cancelButton.textContent = 'Отмена';
  cancelButton.addEventListener('click', onCancel);

  buttons.append(submitButton, cancelButton);

  // --- Сборка формы ---
  form.append(
    nameLabel,
    nameInput,
    dateLabel,
    dateInput,
    payerLabel,
    payerSelect,
    amountLabel,
    amountWrapper,
    creditorHeader,
    splitsContainer,
    commentLabel,
    commentInput,
    buttons,
  );

  container.append(heading, form);

  // --- Отправка формы ---
  form.addEventListener('submit', (event) => {
    event.preventDefault();

    // 1. Переводим общую сумму в копейки
    const totalAmount = toKopecks(Number(amountInput.value));

    // 2. Собираем сплиты, конвертируя их суммы в копейки
    const splits: ExpenseSplit[] = currentSplits.map((s) => ({
      memberId: s.memberId,
      amount: toKopecks(Number(s.amount)),
    }));

    // 3. Валидация: если сумма не число или 0, не отправляем
    if (isNaN(totalAmount) || totalAmount <= 0) {
      void openAlertDialog({
        title: 'Ошибка',
        text: 'Введите корректную сумму',
      });
      return;
    }

    // 4. ВАЛИДАЦИЯ: сумма долей должна строго равняться общей сумме!
    const splitsSum = splits.reduce((acc, s) => acc + s.amount, 0);
    if (splitsSum !== totalAmount) {
      void openAlertDialog({
        title: 'Ошибка',
        text: 'Сумма долей должна быть равна общей сумме операции',
      });
      return;
    }

    // 5. Создаем объект и отправляем
    const expense: Expense = {
      id: crypto.randomUUID(),
      name: nameInput.value,
      date: dateInput.value,
      paidById: payerSelect.value,
      total: totalAmount,
      splits: splits,
      comment: commentInput.value,
    };

    onSubmit(expense);
  });

  return container;
}
