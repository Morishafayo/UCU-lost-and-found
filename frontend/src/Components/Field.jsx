import { cloneElement, isValidElement } from 'react';

// A labelled form field. Shows the label as the placeholder too.
// Usage 1: <Field label="Email" name="email" value={v} onChange={fn} error={err} />
// Usage 2: <Field label="Email" error={err}><input name="email" ... /></Field>
export default function Field({ label, error, hint, children, ...inputProps }) {
  let control;

  if (isValidElement(children) && children.type === 'input') {
    // Your own <input>: add the placeholder if it has none
    control = cloneElement(children, {
      placeholder: children.props.placeholder ?? label,
    });
  } else if (children) {
    // Anything else (like the password wrapper) is used as it is
    control = children;
  } else {
    control = <input placeholder={label} {...inputProps} />;
  }

  return (
    <label className="field">
      {label && <span className="field-label">{label}</span>}
      {control}
      {hint && <span className="field-hint">{hint}</span>}
      {error && <span className="field-error">{error}</span>}
    </label>
  );
}