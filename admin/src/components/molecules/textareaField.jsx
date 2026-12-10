import { useId, useState } from "react";
import { Label } from "../atoms/label";
import { Paragraph } from "../atoms/paragraph";
import { Textarea } from "../atoms/textarea";

export function TextareaField({
  label,
  className = "",
  errorMessage,
  showCount = false,
  ...props
}) {
  const id = useId();
  const [length, setLength] = useState(
    () => String(props.value ?? props.defaultValue ?? "").length,
  );
  const counted = showCount && props.maxLength;
  const overLimit = counted && length > props.maxLength;
  return (
    <div className={`grid grid-cols-1 content-start gap-1.5 ${className}`.trim()}>
      <Label htmlFor={id} text={label} />
      <Textarea
        id={id}
        {...props}
        onInput={(e) => {
          setLength(e.currentTarget.value.length);
          props.onInput?.(e);
        }}
        error={Boolean(errorMessage) || props.error || overLimit}
        aria-describedby={
          [
            props["aria-describedby"],
            counted && `${id}-count`,
            errorMessage && `${id}-error`,
          ]
            .filter(Boolean)
            .join(" ") || undefined
        }
      />
      {counted && (
        <Paragraph
          id={`${id}-count`}
          size="sm"
          variant={overLimit ? "danger" : "default"}
          className="justify-self-end tabular-nums"
          text={`${length} / ${props.maxLength} caracteres`}
        />
      )}
      {errorMessage && (
        <Paragraph
          id={`${id}-error`}
          size="sm"
          variant="danger"
          text={errorMessage}
        />
      )}
    </div>
  );
}
