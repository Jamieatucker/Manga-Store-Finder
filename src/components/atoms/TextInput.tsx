import type { InputHTMLAttributes } from 'react';

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label: string;
  hint?: string;
}

export function TextInput({ id, label, hint, className = '', ...rest }: TextInputProps) {
  const inputId = id ?? 'search-input';
  const hintId = hint ? `${inputId}-hint` : undefined;

  return (
    <div className={`flex w-full flex-col gap-1.5 ${className}`}>
      <label htmlFor={inputId} className="text-sm font-semibold text-ink">
        {label}
      </label>
      <input
        id={inputId}
        aria-describedby={hintId}
        className="w-full rounded-md border border-line bg-paper-raised px-3 py-2.5 text-ink shadow-sm placeholder:text-ink-muted"
        {...rest}
      />
      {hint ? (
        <p id={hintId} className="text-xs text-ink-muted">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
