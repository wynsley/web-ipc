import { FiPlus, FiTrash2 } from "react-icons/fi";
import { fieldErrorFor } from "../../../../helpers/contentMeta";
import { Button } from "../../../atoms/button";
import { Title } from "../../../atoms/titles";
import { Field } from "../../field";
import { TextareaField } from "../../textareaField";

export function ProcessBlockEditor({ data, onChange, fieldErrors, disabled }) {
  const updateList = (key, index, value) => {
    onChange((current) => ({
      ...current,
      [key]: current[key].map((item, i) => (i === index ? value : item)),
    }));
  };

  const addListItem = (key, max, initial) => {
    if (data[key].length >= max) return;
    onChange((current) => ({ ...current, [key]: [...current[key], initial] }));
  };

  const removeListItem = (key, index) => {
    if (data[key].length <= 1) return;
    onChange((current) => ({
      ...current,
      [key]: current[key].filter((_, i) => i !== index),
    }));
  };

  const updateStep = (index, field, value) => {
    onChange((current) => ({
      ...current,
      steps: current.steps.map((step, i) =>
        i === index ? { ...step, [field]: value } : step,
      ),
    }));
  };

  return (
    <div className="grid grid-cols-1 gap-6">
      <section className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-soft/40 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title level="h4" text="Requisitos para postular (1 a 10)" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || data.requirements.length >= 10}
            onClick={() => addListItem("requirements", 10, "")}
          >
            <FiPlus aria-hidden="true" />
            Añadir requisito
          </Button>
        </div>
        {data.requirements.map((item, index) => (
          <div
            key={index}
            className="grid grid-cols-1 items-end gap-2 sm:grid-cols-[1fr_auto]"
          >
            <Field
              label={`Requisito ${index + 1}`}
              value={item}
              onChange={(event) =>
                updateList("requirements", index, event.target.value)
              }
              disabled={disabled}
              errorMessage={fieldErrorFor(
                fieldErrors,
                `requirements.${index}`,
              )}
            />
            <Button
              type="button"
              variant="danger"
              size="sm"
              aria-label={`Quitar requisito ${index + 1}`}
              disabled={disabled || data.requirements.length <= 1}
              onClick={() => removeListItem("requirements", index)}
            >
              <FiTrash2 aria-hidden="true" />
            </Button>
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-3 rounded-xl border border-line bg-soft/40 p-3.5 sm:p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title level="h4" text="Pasos del proceso (1 a 6)" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || data.steps.length >= 6}
            onClick={() =>
              addListItem("steps", 6, { title: "", description: "" })
            }
          >
            <FiPlus aria-hidden="true" />
            Añadir paso
          </Button>
        </div>
        {data.steps.map((step, index) => (
          <div
            key={index}
            className="grid grid-cols-1 gap-3 rounded-lg border border-line bg-card p-3"
          >
            <div className="flex items-center justify-between gap-2">
              <Title level="h5" text={`Paso ${index + 1}`} />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Quitar paso ${index + 1}`}
                disabled={disabled || data.steps.length <= 1}
                onClick={() => removeListItem("steps", index)}
              >
                <FiTrash2 aria-hidden="true" />
              </Button>
            </div>
            <Field
              label="Título del paso"
              value={step.title}
              onChange={(event) =>
                updateStep(index, "title", event.target.value)
              }
              disabled={disabled}
              errorMessage={fieldErrorFor(fieldErrors, `steps.${index}.title`)}
            />
            <TextareaField
              label="Descripción"
              rows={2}
              value={step.description}
              onChange={(event) =>
                updateStep(index, "description", event.target.value)
              }
              disabled={disabled}
              errorMessage={fieldErrorFor(
                fieldErrors,
                `steps.${index}.description`,
              )}
            />
          </div>
        ))}
      </section>

      <section className="grid grid-cols-1 gap-4 rounded-xl border border-line bg-soft/40 p-3.5 sm:p-4">
        <Title level="h4" text="Modalidad y turnos" />
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <Field
            label="Modalidad"
            value={data.modality}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                modality: event.target.value,
              }))
            }
            disabled={disabled}
            errorMessage={fieldErrorFor(fieldErrors, "modality")}
          />
          <Field
            label="Descripción de la modalidad"
            value={data.modalityDescription}
            onChange={(event) =>
              onChange((current) => ({
                ...current,
                modalityDescription: event.target.value,
              }))
            }
            disabled={disabled}
            errorMessage={fieldErrorFor(fieldErrors, "modalityDescription")}
          />
        </div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title level="h5" text="Turnos disponibles (1 a 4)" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || data.shifts.length >= 4}
            onClick={() => addListItem("shifts", 4, "")}
          >
            <FiPlus aria-hidden="true" />
            Añadir turno
          </Button>
        </div>
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
          {data.shifts.map((shift, index) => (
            <div key={index} className="grid items-end gap-2 grid-cols-[1fr_auto]">
              <Field
                label={`Turno ${index + 1}`}
                value={shift}
                onChange={(event) =>
                  updateList("shifts", index, event.target.value)
                }
                disabled={disabled}
                errorMessage={fieldErrorFor(fieldErrors, `shifts.${index}`)}
              />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Quitar turno ${index + 1}`}
                disabled={disabled || data.shifts.length <= 1}
                onClick={() => removeListItem("shifts", index)}
              >
                <FiTrash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
