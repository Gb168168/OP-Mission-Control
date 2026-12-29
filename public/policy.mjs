export const roles = {
  super_admin: ['最高管理者','系統設定、核心管理者與全部管理功能'],
  core_admin: ['核心管理者','人員、帶教、教材、培訓與考核管理'],
  staff: ['正式人員','日常工作、知識庫與受指派的帶教任務'],
  trainee: ['新人','培訓課程、個人進度、考試與個人成績']
};
export function canEdit(actor, member, next) {
  return actor.id !== member.id && ['core_admin','staff','trainee'].includes(next)
    && member.role !== 'super_admin' && (actor.role === 'super_admin' ||
      (actor.role === 'core_admin' && member.role !== 'core_admin' && next !== 'core_admin'));
}
export function can(actor, action, subject) {
  if (actor.role === 'super_admin') return true;
  if (actor.role === 'core_admin') return ['members','assign','materials','training','assessment','work','knowledge'].includes(action);
  if (actor.role === 'staff') return ['work','knowledge'].includes(action) ||
    (action === 'coach' && subject?.role === 'trainee' && subject.mentor === actor.id);
  return actor.role === 'trainee' && actor.id === subject?.id &&
    ['courses','progress','exam','scores'].includes(action);
}
