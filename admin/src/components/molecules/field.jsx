import { useId } from "react";
import { Input } from "../atoms/input";
import { Label } from "../atoms/label";
import { Paragraph } from "../atoms/paragraph";

export function Field({ label, className = "", errorMessage, ...props }) {
  const id = useId();
  return (
    <div className={`grid grid-cols-1 content-start gap-1.5 ${className}`.trim()}>
      <Label htmlFor={id} text={label} />
      <Input
        id={id}
        {...props}
        error={Boolean(errorMessage) || props.error}
        aria-describedby={
          [props["aria-describedby"], errorMessage && `${id}-error`]
            .filter(Boolean)
            .join(" ") || undefined
        }
      />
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
