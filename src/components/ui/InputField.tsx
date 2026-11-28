import React, { useId } from 'react';
import { AlertCircle } from 'lucide-react';
import styles from './ui.module.css';

interface InputFieldProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  suffix?: string;
  hint?: string;
  error?: string;
}

export const InputField: React.FC<InputFieldProps> = ({
  label,
  suffix,
  hint,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const inputId = id ?? generatedId;
  const errorId = `${inputId}-err`;

  return (
    <div className={styles.field}>
      <label htmlFor={inputId} className={styles.fieldLabel}>
        {label}
      </label>
      <div className={styles.inputWrap}>
        <input
          id={inputId}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          className={`${styles.input} ${suffix ? styles.inputWithSuffix : ''} ${
            error ? styles.inputError : ''
          } ${className}`}
          {...rest}
        />
        {suffix && <span className={styles.inputSuffix}>{suffix}</span>}
      </div>
      {hint && !error && <span className={styles.fieldHint}>{hint}</span>}
      {error && (
        <span id={errorId} className={styles.errorText} role="alert">
          <AlertCircle size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
};

interface SelectFieldProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  label: string;
  options: string[];
  error?: string;
}

export const SelectField: React.FC<SelectFieldProps> = ({
  label,
  options,
  error,
  id,
  className = '',
  ...rest
}) => {
  const generatedId = useId();
  const selectId = id ?? generatedId;

  return (
    <div className={styles.field}>
      <label htmlFor={selectId} className={styles.fieldLabel}>
        {label}
      </label>
      <select
        id={selectId}
        className={`${styles.input} ${error ? styles.inputError : ''} ${className}`}
        {...rest}
      >
        {options.map((opt) => (
          <option key={opt} value={opt}>
            {opt}
          </option>
        ))}
      </select>
      {error && (
        <span className={styles.errorText} role="alert">
          <AlertCircle size={14} strokeWidth={2} style={{ flexShrink: 0, marginTop: 2 }} />
          <span>{error}</span>
        </span>
      )}
    </div>
  );
};
