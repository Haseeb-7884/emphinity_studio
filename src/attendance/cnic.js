/** Adds the dashes while typing: 00000-0000000-0 */
export function formatCnic(value) {
  const d = value.replace(/\D/g, '').slice(0, 13);
  return [d.slice(0, 5), d.slice(5, 12), d.slice(12)].filter(Boolean).join('-');
}
