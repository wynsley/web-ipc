// Operaciones inmutables para listas editables (fotos, tarjetas, integrantes).
export function updateItemAt(list, index, patch) {
  return list.map((item, i) => (i === index ? { ...item, ...patch } : item));
}

export function removeItemAt(list, index) {
  return list.filter((_, i) => i !== index);
}

export function moveItem(list, from, to) {
  if (to < 0 || to >= list.length || from === to) return list;
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
}
