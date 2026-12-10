// Compara el borrador de un bloque con lo que muestra la web (publicado o
// base) para marcar cada elemento de las listas: nuevo, modificado, movido o
// que se eliminará. Los elementos no tienen id, así que se emparejan por
// contenido: primero los idénticos (subsecuencia común más larga) y, en cada
// tramo distinto, los más parecidos.

const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

const isFilled = (value) =>
  value !== "" && value !== null && value !== undefined;

const words = (text) =>
  new Set(
    text
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((word) => word.length > 2),
  );

// Palabras que comparten dos textos (una edición conserva casi siempre alguna).
function sharedWords(a, b) {
  const left = words(a);
  let count = 0;
  for (const word of words(b)) if (left.has(word)) count += 1;
  return count;
}

// Parecido entre dos elementos: 0 si no comparten nada. Un campo idéntico
// pesa más que un texto retocado.
function similarity(a, b) {
  if (typeof a === "string" && typeof b === "string") return sharedWords(a, b);
  if (!a || !b || typeof a !== "object" || typeof b !== "object") return 0;
  // Un elemento recién añadido (casi todos sus textos vacíos) no es la
  // edición de otro, aunque conserve el ícono o el prefijo por defecto.
  const texts = Object.values(b).filter((value) => typeof value === "string");
  const empty = texts.filter((value) => value.trim() === "").length;
  if (empty > texts.length - empty) return 0;
  let score = 0;
  for (const key of Object.keys(a)) {
    if (!isFilled(a[key])) continue;
    if (same(a[key], b[key])) score += 2;
    else if (typeof a[key] === "string" && typeof b[key] === "string") {
      score += sharedWords(a[key], b[key]) > 0 ? 1 : 0;
    }
  }
  return score;
}

// Pares [i, j] de la subsecuencia común más larga (elementos idénticos).
function commonPairs(base, draft) {
  const rows = base.length;
  const cols = draft.length;
  const table = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let i = rows - 1; i >= 0; i -= 1) {
    for (let j = cols - 1; j >= 0; j -= 1) {
      table[i][j] = same(base[i], draft[j])
        ? table[i + 1][j + 1] + 1
        : Math.max(table[i + 1][j], table[i][j + 1]);
    }
  }
  const pairs = [];
  let i = 0;
  let j = 0;
  while (i < rows && j < cols) {
    if (same(base[i], draft[j])) {
      pairs.push([i, j]);
      i += 1;
      j += 1;
    } else if (table[i + 1][j] >= table[i][j + 1]) {
      i += 1;
    } else {
      j += 1;
    }
  }
  return pairs;
}

// Dentro de un tramo distinto se emparejan, en orden, los elementos que se
// parecen (máximo parecido total); el resto son nuevos o eliminados.
function pairGap(base, draft, baseIdx, draftIdx) {
  const rows = baseIdx.length;
  const cols = draftIdx.length;
  const score = Array.from({ length: rows + 1 }, () => new Array(cols + 1).fill(0));
  for (let a = rows - 1; a >= 0; a -= 1) {
    for (let b = cols - 1; b >= 0; b -= 1) {
      const sim = similarity(base[baseIdx[a]], draft[draftIdx[b]]);
      score[a][b] = Math.max(
        score[a + 1][b],
        score[a][b + 1],
        sim > 0 ? score[a + 1][b + 1] + sim : 0,
      );
    }
  }
  const pairs = [];
  let a = 0;
  let b = 0;
  while (a < rows && b < cols) {
    const sim = similarity(base[baseIdx[a]], draft[draftIdx[b]]);
    if (sim > 0 && score[a][b] === score[a + 1][b + 1] + sim) {
      pairs.push([baseIdx[a], draftIdx[b]]);
      a += 1;
      b += 1;
    } else if (score[a + 1][b] >= score[a][b + 1]) {
      a += 1;
    } else {
      b += 1;
    }
  }
  return pairs;
}

// Devuelve «statuses» (uno por elemento del borrador: same, new, modified o
// moved, con su índice en la web) y «removed» (elementos de la web que ya no
// están). «insertAt» es la posición del borrador delante de la que se muestra
// el eliminado y a la que vuelve al restaurarlo (draft.length = al final).
export function diffList(base, draft) {
  const statuses = draft.map(() => ({ status: "new", baseIndex: null }));
  if (!Array.isArray(base)) {
    return { statuses: draft.map(() => ({ status: "same", baseIndex: null })), removed: [] };
  }

  const matched = new Set();
  const anchors = commonPairs(base, draft);
  for (const [i, j] of anchors) {
    statuses[j] = { status: "same", baseIndex: i };
    matched.add(i);
  }

  // Tramos entre anclas: lo que no es idéntico se empareja como modificado.
  const bounds = [[-1, -1], ...anchors, [base.length, draft.length]];
  for (let k = 0; k < bounds.length - 1; k += 1) {
    const [bi0, dj0] = bounds[k];
    const [bi1, dj1] = bounds[k + 1];
    const baseIdx = [];
    const draftIdx = [];
    for (let i = bi0 + 1; i < bi1; i += 1) baseIdx.push(i);
    for (let j = dj0 + 1; j < dj1; j += 1) draftIdx.push(j);
    for (const [i, j] of pairGap(base, draft, baseIdx, draftIdx)) {
      statuses[j] = { status: "modified", baseIndex: i };
      matched.add(i);
    }
  }

  // Un elemento idéntico que solo cambió de sitio sale como «nuevo» más
  // «eliminado»: se une como «movido».
  const removedIdx = base.map((_, i) => i).filter((i) => !matched.has(i));
  const leftovers = new Set(removedIdx);
  statuses.forEach((entry, j) => {
    if (entry.status !== "new") return;
    const twin = [...leftovers].find((i) => same(base[i], draft[j]));
    if (twin === undefined) return;
    statuses[j] = { status: "moved", baseIndex: twin };
    leftovers.delete(twin);
  });

  // Posición de cada eliminado: justo después del elemento del borrador que
  // lo precedía en la web (o al principio).
  const removed = [...leftovers].map((i) => {
    let insertAt = 0;
    statuses.forEach(({ baseIndex }, j) => {
      if (baseIndex !== null && baseIndex < i) insertAt = j + 1;
    });
    return { item: base[i], baseIndex: i, insertAt };
  });

  return { statuses, removed };
}

// Resumen de todo el bloque: elementos por estado en todas las listas y
// cuántos campos sueltos (títulos, textos) cambiaron.
export function summarizeChanges(base, draft) {
  const summary = { added: 0, modified: 0, moved: 0, removed: 0, fields: 0 };
  if (!base || !draft || typeof draft !== "object") return summary;
  for (const key of Object.keys(draft)) {
    const value = draft[key];
    if (Array.isArray(value) && Array.isArray(base[key])) {
      const { statuses, removed } = diffList(base[key], value);
      for (const { status } of statuses) {
        if (status === "new") summary.added += 1;
        if (status === "modified") summary.modified += 1;
        if (status === "moved") summary.moved += 1;
      }
      summary.removed += removed.length;
    } else if (!same(value, base[key])) {
      summary.fields += 1;
    }
  }
  return summary;
}

export function countChanges(summary) {
  return (
    summary.added + summary.modified + summary.moved + summary.removed + summary.fields
  );
}

// Lo que muestra la web hoy: la versión publicada o, si nunca se publicó,
// el contenido base.
export function liveContentData(block) {
  if (!block) return null;
  const published = block.isPublished ?? block.published;
  return published && block.publishedData
    ? block.publishedData
    : block.defaultData ?? null;
}

// Nombre legible de un elemento para mostrarlo cuando ya no está en el borrador.
export function describeItem(item) {
  if (typeof item === "string") return item.trim() || "(vacío)";
  if (!item || typeof item !== "object") return "(sin título)";
  const text = [item.title, item.name, item.label, item.question, item.alt].find(
    (value) => typeof value === "string" && value.trim(),
  );
  return text ? text.trim() : "(sin título)";
}

const MAX_NAMES = 4;

function nameList(items) {
  const names = items.map((item) => `«${describeItem(item)}»`);
  if (names.length <= MAX_NAMES) return names.join(", ");
  return `${names.slice(0, MAX_NAMES).join(", ")} y ${names.length - MAX_NAMES} más`;
}

// Lista legible de lo que cambiará en la web: una línea por tipo de cambio
// con los nombres de los elementos afectados.
export function describeChanges(base, draft) {
  const groups = { added: [], modified: [], removed: [], moved: [] };
  let fields = 0;
  if (base && draft && typeof draft === "object") {
    for (const key of Object.keys(draft)) {
      const value = draft[key];
      if (Array.isArray(value) && Array.isArray(base[key])) {
        const { statuses, removed } = diffList(base[key], value);
        statuses.forEach(({ status }, index) => {
          if (status === "new") groups.added.push(value[index]);
          if (status === "modified") groups.modified.push(value[index]);
          if (status === "moved") groups.moved.push(value[index]);
        });
        groups.removed.push(...removed.map((entry) => entry.item));
      } else if (!same(value, base[key])) {
        fields += 1;
      }
    }
  }
  const lines = [];
  if (groups.added.length) lines.push(`Nuevo: ${nameList(groups.added)}`);
  if (groups.modified.length) lines.push(`Modificado: ${nameList(groups.modified)}`);
  if (groups.removed.length) lines.push(`Se eliminará: ${nameList(groups.removed)}`);
  if (groups.moved.length) lines.push(`Cambia de posición: ${nameList(groups.moved)}`);
  if (fields) {
    lines.push(
      fields === 1
        ? "1 texto general modificado (títulos, introducciones o datos sueltos)"
        : `${fields} textos generales modificados (títulos, introducciones o datos sueltos)`,
    );
  }
  return lines;
}
