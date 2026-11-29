import type { Group } from '../../models/types';

type GroupHeaderHandlers = {
  onDelete: (groupId: string) => void;
  onBack: () => void;
  onRename: () => void;
};

export function createGroupHeader(
  group: Group,
  { onDelete, onBack, onRename }: GroupHeaderHandlers,
) {
  const headerSection = document.createElement('section');
  headerSection.className = 'group-header';

  const title = document.createElement('h1');
  title.textContent = group.name;

  const buttonsWrapper = document.createElement('div');
  buttonsWrapper.className = 'header-buttons';

  const editNameButton = document.createElement('button');
  editNameButton.type = 'button';
  editNameButton.textContent = '✏️';
  editNameButton.addEventListener('click', onRename);

  const deleteGroupButton = document.createElement('button');
  deleteGroupButton.type = 'button';
  deleteGroupButton.textContent = '❌';
  deleteGroupButton.addEventListener('click', () => onDelete(group.id));

  const returnButton = document.createElement('button');
  returnButton.type = 'button';
  returnButton.textContent = '←';
  returnButton.addEventListener('click', onBack);

  buttonsWrapper.append(returnButton, editNameButton, deleteGroupButton);

  headerSection.append(buttonsWrapper, title);
  return headerSection;
}
