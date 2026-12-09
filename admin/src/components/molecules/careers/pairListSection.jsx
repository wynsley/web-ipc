import { fieldErrorFor } from "../../../helpers/contentMeta";
import { Title } from "../../atoms/titles";
import { Field } from "../field";
import { TextareaField } from "../textareaField";
import { useListReveal } from "../../../hooks/useListReveal";
import { EditorSection } from "./editorSection";
import { RemoveButton } from "../removeButton";
import { itemKey } from "../../../helpers/itemKeys";

// Lista de pares título + descripción (destacados, áreas, beneficios).
export function PairListSection({
  title,
  addLabel,
  items,
  minItems,
  maxItems,
  fieldPrefix,
  fieldErrors,
  disabled,
  onChange,
}) {
  const [listRef, reveal] = useListReveal();
  const update = (index, key, value) =>
    onChange(
      items.map((item, i) => (i === index ? { ...item, [key]: value } : item)),
    );
  const add = () =>
    items.length < maxItems &&
    onChange([...items, { title: "", description: "" }]);
  const remove = (index) =>
    items.length > minItems && onChange(items.filter((_, i) => i !== index));

  return (
    <EditorSection
      title={title}
      addLabel={addLabel}
      onAdd={add}
      addDisabled={disabled}
      count={items.length}
      maxItems={maxItems}
      reveal={reveal}
    >
      <div ref={listRef} className="grid grid-cols-1 gap-3 md:grid-cols-2">
        {items.map((item, index) => (
          <div
            key={itemKey(item, index)}
            className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-card p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <Title level="h5" text={`Elemento ${index + 1}`} />
              <RemoveButton
                label={`Quitar elemento ${index + 1}`}
                disabled={disabled || items.length <= minItems}
                onClick={() => remove(index)}
              />
            </div>
            <Field
              label="Título"
              value={item.title}
              disabled={disabled}
              onChange={(event) => update(index, "title", event.target.value)}
              errorMessage={fieldErrorFor(
                fieldErrors,
                `${fieldPrefix}.${index}.title`,
              )}
            />
            <TextareaField
              label="Descripción"
              rows={2}
              value={item.description}
              disabled={disabled}
              onChange={(event) =>
                update(index, "description", event.target.value)
              }
              errorMessage={fieldErrorFor(
                fieldErrors,
                `${fieldPrefix}.${index}.description`,
              )}
            />
          </div>
        ))}
      </div>
    </EditorSection>
  );
}
