// Identificador estable de cada elemento de una lista editable. Se guarda bajo
// un Symbol: JSON.stringify lo ignora (no viaja a la API ni cambia las
// comparaciones) y el spread «{ ...item, ...cambio }» lo conserva al editar.
// Así React no confunde una tarjeta con otra al borrar o reordenar.
const ITEM_KEY = Symbol("itemKey");
let nextKey = 0;

// Da un id a cada objeto de cualquier lista (también anidada) que no lo
// tenga. Solo toca objetos nuevos, que aún no son parte de otro estado.
export function ensureItemKeys(value) {
  if (Array.isArray(value)) {
    for (const item of value) {
      if (item && typeof item === "object" && !Array.isArray(item)) {
        if (!Object.prototype.hasOwnProperty.call(item, ITEM_KEY)) {
          nextKey += 1;
          Object.defineProperty(item, ITEM_KEY, {
            value: `item-${nextKey}`,
            enumerable: true,
          });
        }
      }
      ensureItemKeys(item);
    }
  } else if (value && typeof value === "object") {
    for (const child of Object.values(value)) ensureItemKeys(child);
  }
  return value;
}

// Clave para React: el id del elemento o, en listas de textos, su posición.
export function itemKey(item, index) {
  return (item && typeof item === "object" && item[ITEM_KEY]) || `index-${index}`;
}
