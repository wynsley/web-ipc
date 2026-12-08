import {
  fieldErrorFor,
  STAT_PREFIX_OPTIONS,
} from "../../../../helpers/contentMeta";
import { Paragraph } from "../../../atoms/paragraph";
import { Title } from "../../../atoms/titles";
import { Field } from "../../field";
import { SelectField } from "../../selectField";

const SLOT_LABELS = [
  "Indicador 1 (superior en Inicio / izquierda en Vida estudiantil)",
  "Indicador 2 (central destacado)",
  "Indicador 3 (inferior en Inicio / derecha en Vida estudiantil)",
];

export function StatsBlockEditor({ data, onChange, fieldErrors, disabled }) {
  const updateItem = (index, key, value) => {
    onChange((current) => ({
      ...current,
      items: current.items.map((item, i) =>
        i === index ? { ...item, [key]: value } : item,
      ),
    }));
  };

  return (
    <div className="grid grid-cols-1 gap-4">
      <Paragraph
        size="sm"
        text="El diseño reserva exactamente 3 indicadores institucionales para mantener el equilibrio visual en Inicio y Vida estudiantil."
      />
      {data.items.map((item, index) => (
        <section
          key={index}
          className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-soft/40 p-3.5 sm:p-4"
        >
          <Title
            level="h4"
            text={SLOT_LABELS[index] || `Indicador ${index + 1}`}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field
              label="Valor numérico"
              type="number"
              min="0"
              max="1000000"
              step="1"
              value={item.value}
              onChange={(event) => {
                const raw = event.target.value;
                updateItem(index, "value", raw === "" ? "" : Number(raw));
              }}
              disabled={disabled}
              errorMessage={fieldErrorFor(fieldErrors, `items.${index}.value`)}
            />
            <SelectField
              label="Prefijo"
              options={STAT_PREFIX_OPTIONS}
              value={item.prefix}
              onChange={(event) =>
                updateItem(index, "prefix", event.target.value)
              }
              disabled={disabled}
            />
            <Field
              label="Sufijo (opcional)"
              value={item.suffix}
              onChange={(event) =>
                updateItem(index, "suffix", event.target.value)
              }
              disabled={disabled}
              placeholder="Ej. % o años"
              errorMessage={fieldErrorFor(fieldErrors, `items.${index}.suffix`)}
            />
            <Field
              label="Etiqueta visible"
              value={item.description}
              onChange={(event) =>
                updateItem(index, "description", event.target.value)
              }
              disabled={disabled}
              errorMessage={fieldErrorFor(
                fieldErrors,
                `items.${index}.description`,
              )}
            />
          </div>
        </section>
      ))}
    </div>
  );
}
