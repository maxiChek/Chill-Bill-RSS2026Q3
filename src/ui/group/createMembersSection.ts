import type { Member } from '../../models/types';
import { appendOrEmpty } from '../helpers/list';

type MembersSectionHandlers = {
  onAddMember: () => void;
  onEditMember: (memberId: string) => void;
  onDeleteMember: (memberId: string) => void;
};

export function createMembersSection(
  members: Member[],
  { onAddMember, onEditMember, onDeleteMember }: MembersSectionHandlers,
) {
  const membersSection = document.createElement('section');
  membersSection.className = 'members-section';

  const memberHeading = document.createElement('h2');
  memberHeading.textContent = 'Участники';

  const membersElements = members.map((m) => {
    const memberWrapper = document.createElement('div');
    memberWrapper.className = 'member-wrapper';

    const memberName = document.createElement('span');
    memberName.textContent = m.name;

    const buttonsWrapper = document.createElement('div');
    buttonsWrapper.className = 'member-buttons';

    const editMemberButton = document.createElement('button');
    editMemberButton.type = 'button';
    editMemberButton.textContent = '✏️';
    editMemberButton.ariaLabel = `Редактировать участника: ${m.name}`;
    editMemberButton.title = `Редактировать участника: ${m.name}`;
    editMemberButton.addEventListener('click', () => onEditMember(m.id));

    const deleteMemberButton = document.createElement('button');
    deleteMemberButton.type = 'button';
    deleteMemberButton.textContent = '❌';
    deleteMemberButton.ariaLabel = `Удалить участника: ${m.name}`;
    deleteMemberButton.title = `Удалить участника: ${m.name}`;
    deleteMemberButton.addEventListener('click', () => onDeleteMember(m.id));

    buttonsWrapper.append(editMemberButton, deleteMemberButton);
    memberWrapper.append(memberName, buttonsWrapper);
    return memberWrapper;
  });

  const membersWrapper = document.createElement('div');
  membersWrapper.className = 'members-wrapper';
  appendOrEmpty(membersWrapper, membersElements, 'В этой группе пока нет участников');

  const addMemberButton = document.createElement('button');
  addMemberButton.type = 'button';
  addMemberButton.textContent = '➕';
  addMemberButton.ariaLabel = 'Добавить участника';
  addMemberButton.title = 'Добавить участника';
  addMemberButton.addEventListener('click', () => onAddMember());

  const membersHeader = document.createElement('div');
  membersHeader.className = 'members-header';
  membersHeader.append(memberHeading, addMemberButton);

  membersSection.append(membersHeader, membersWrapper);

  return membersSection;
}
