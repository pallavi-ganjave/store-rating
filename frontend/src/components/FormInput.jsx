// A labelled input with its error message underneath
export default function FormInput({ label, name, value, onChange, error, type = 'text', hint, multiline, autoComplete }) {
  const Field = multiline ? 'textarea' : 'input';

  return (
    <div className="form-field">
      <label htmlFor={name}>{label}</label>
      <Field
        id={name}
        name={name}
        type={multiline ? undefined : type}
        value={value}
        onChange={onChange}
        autoComplete={autoComplete}
        rows={multiline ? 3 : undefined}
        className={error ? 'has-error' : ''}
      />
      {hint && !error && <small className="hint">{hint}</small>}
      {error && <small className="error-text">{error}</small>}
    </div>
  );
}
