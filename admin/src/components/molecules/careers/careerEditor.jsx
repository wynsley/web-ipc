import { FiPlus, FiTrash2 } from "react-icons/fi";
import { fieldErrorFor } from "../../../helpers/contentMeta";
import { Button } from "../../atoms/button";
import { Title } from "../../atoms/titles";
import { Field } from "../field";
import { InlineImagePicker } from "../media/inlineImagePicker";
import { TextareaField } from "../textareaField";

function PairListSection({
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
    <section className="grid gap-3 rounded-xl border border-line bg-soft/40 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <Title level="h4" text={title} />
        <Button
          type="button"
          variant="secondary"
          size="sm"
          disabled={disabled || items.length >= maxItems}
          onClick={add}
        >
          <FiPlus aria-hidden="true" />
          {addLabel}
        </Button>
      </div>
      <div className="grid gap-3 md:grid-cols-2">
        {items.map((item, index) => (
          <div
            key={index}
            className="grid gap-3 rounded-lg border border-line bg-card p-3.5"
          >
            <div className="flex items-center justify-between gap-2">
              <Title level="h5" text={`Elemento ${index + 1}`} />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Quitar elemento ${index + 1}`}
                disabled={disabled || items.length <= minItems}
                onClick={() => remove(index)}
              >
                <FiTrash2 aria-hidden="true" />
              </Button>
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
    </section>
  );
}

export function CareerEditor({ data, onChange, fieldErrors, disabled }) {
  const setField = (key) => (event) => {
    const value = event.target.value;
    onChange((current) => ({ ...current, [key]: value }));
  };

  const updateWorkplace = (index, value) =>
    onChange((current) => ({
      ...current,
      workplaces: current.workplaces.map((item, i) =>
        i === index ? value : item,
      ),
    }));

  const updateCycle = (index, key, value) =>
    onChange((current) => ({
      ...current,
      curriculumCycles: current.curriculumCycles.map((cycle, i) =>
        i === index ? { ...cycle, [key]: value } : cycle,
      ),
    }));

  return (
    <div className="grid gap-6">
      <section className="grid gap-4 rounded-xl border border-line bg-soft/40 p-4">
        <Title level="h4" text="Datos generales y portada" />
        <InlineImagePicker
          label="Imagen de portada de la carrera (opcional)"
          value={data.coverImageUrl || ""}
          alt={data.title}
          disabled={disabled}
          errorMessage={fieldErrorFor(fieldErrors, "coverImageUrl")}
          onChange={(coverImageUrl) =>
            onChange((current) => ({ ...current, coverImageUrl }))
          }
        />
        <div className="grid gap-4 md:grid-cols-2">
          <Field
            label="Nombre de la carrera"
            value={data.title}
            disabled={disabled}
            onChange={setField("title")}
            errorMessage={fieldErrorFor(fieldErrors, "title")}
          />
          <Field
            label="Título obtenido"
            value={data.degreeTitle}
            disabled={disabled}
            onChange={setField("degreeTitle")}
            errorMessage={fieldErrorFor(fieldErrors, "degreeTitle")}
          />
          <Field
            label="Duración"
            value={data.duration}
            disabled={disabled}
            onChange={setField("duration")}
            errorMessage={fieldErrorFor(fieldErrors, "duration")}
          />
          <Field
            label="Modalidad"
            value={data.modality}
            disabled={disabled}
            onChange={setField("modality")}
            errorMessage={fieldErrorFor(fieldErrors, "modality")}
          />
        </div>
        <TextareaField
          label="Descripción / resumen principal"
          rows={3}
          value={data.shortSummary}
          disabled={disabled}
          onChange={setField("shortSummary")}
          errorMessage={fieldErrorFor(fieldErrors, "shortSummary")}
        />
      </section>

      <PairListSection
        title="Puntos destacados / capacidades (0 a 4)"
        addLabel="Añadir destacado"
        items={data.highlights}
        minItems={0}
        maxItems={4}
        fieldPrefix="highlights"
        fieldErrors={fieldErrors}
        disabled={disabled}
        onChange={(highlights) =>
          onChange((current) => ({ ...current, highlights }))
        }
      />

      <PairListSection
        title="Áreas de aprendizaje (1 a 8)"
        addLabel="Añadir área"
        items={data.learningAreas}
        minItems={1}
        maxItems={8}
        fieldPrefix="learningAreas"
        fieldErrors={fieldErrors}
        disabled={disabled}
        onChange={(learningAreas) =>
          onChange((current) => ({ ...current, learningAreas }))
        }
      />

      <section className="grid gap-3 rounded-xl border border-line bg-soft/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title level="h4" text="Campo laboral / ámbitos (1 a 10)" />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || data.workplaces.length >= 10}
            onClick={() =>
              onChange((current) => ({
                ...current,
                workplaces: [...current.workplaces, ""],
              }))
            }
          >
            <FiPlus aria-hidden="true" />
            Añadir ámbito
          </Button>
        </div>
        <div className="grid gap-2.5 md:grid-cols-2">
          {data.workplaces.map((item, index) => (
            <div
              key={index}
              className="grid grid-cols-[1fr_auto] items-end gap-2"
            >
              <Field
                label={`Ámbito ${index + 1}`}
                value={item}
                disabled={disabled}
                onChange={(event) => updateWorkplace(index, event.target.value)}
                errorMessage={fieldErrorFor(
                  fieldErrors,
                  `workplaces.${index}`,
                )}
              />
              <Button
                type="button"
                variant="danger"
                size="sm"
                aria-label={`Quitar ámbito ${index + 1}`}
                disabled={disabled || data.workplaces.length <= 1}
                onClick={() =>
                  onChange((current) => ({
                    ...current,
                    workplaces: current.workplaces.filter((_, i) => i !== index),
                  }))
                }
              >
                <FiTrash2 aria-hidden="true" />
              </Button>
            </div>
          ))}
        </div>
      </section>

      <PairListSection
        title="Beneficios de estudiar esta carrera (1 a 6)"
        addLabel="Añadir beneficio"
        items={data.benefits}
        minItems={1}
        maxItems={6}
        fieldPrefix="benefits"
        fieldErrors={fieldErrors}
        disabled={disabled}
        onChange={(benefits) =>
          onChange((current) => ({ ...current, benefits }))
        }
      />

      <section className="grid gap-3 rounded-xl border border-line bg-soft/40 p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <Title
            level="h4"
            text="Ciclos académicos y cursos (opcional, 0 a 8)"
          />
          <Button
            type="button"
            variant="secondary"
            size="sm"
            disabled={disabled || data.curriculumCycles.length >= 8}
            onClick={() =>
              onChange((current) => ({
                ...current,
                curriculumCycles: [
                  ...current.curriculumCycles,
                  {
                    title: `CICLO ${current.curriculumCycles.length + 1}`,
                    courses: ["Curso 1"],
                  },
                ],
              }))
            }
          >
            <FiPlus aria-hidden="true" />
            Añadir ciclo
          </Button>
        </div>
        <div className="grid gap-3 md:grid-cols-2">
          {data.curriculumCycles.map((cycle, index) => (
            <div
              key={index}
              className="grid gap-3 rounded-lg border border-line bg-card p-3.5"
            >
              <div className="flex items-center justify-between gap-2">
                <Title level="h5" text={cycle.title || `Ciclo ${index + 1}`} />
                <Button
                  type="button"
                  variant="danger"
                  size="sm"
                  aria-label={`Quitar ciclo ${index + 1}`}
                  disabled={disabled}
                  onClick={() =>
                    onChange((current) => ({
                      ...current,
                      curriculumCycles: current.curriculumCycles.filter(
                        (_, i) => i !== index,
                      ),
                    }))
                  }
                >
                  <FiTrash2 aria-hidden="true" />
                </Button>
              </div>
              <Field
                label="Nombre del ciclo"
                value={cycle.title}
                disabled={disabled}
                onChange={(event) =>
                  updateCycle(index, "title", event.target.value)
                }
                errorMessage={fieldErrorFor(
                  fieldErrors,
                  `curriculumCycles.${index}.title`,
                )}
              />
              <TextareaField
                label="Cursos (uno por línea, 1 a 12)"
                rows={4}
                value={(cycle.courses || []).join("\n")}
                disabled={disabled}
                onChange={(event) =>
                  updateCycle(
                    index,
                    "courses",
                    event.target.value
                      .split("\n")
                      .map((line) => line.trim())
                      .filter(Boolean),
                  )
                }
                errorMessage={fieldErrorFor(
                  fieldErrors,
                  `curriculumCycles.${index}.courses`,
                )}
              />
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
