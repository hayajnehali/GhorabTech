/** كلاس شارة الحالة من اسمها: RequiresAction تصبح status-badge--requires-action */
export function statusBadgeClass(status: string | undefined): string {
  const name = (status ?? 'Draft')
    .replace(/([a-z])([A-Z])/g, '$1-$2')
    .toLowerCase();
  return `status-badge--${name}`;
}
