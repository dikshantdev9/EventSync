import React from 'react';
import { twMerge } from 'tailwind-merge';

const CONTROL =
'w-full rounded-lg border bg-white px-3 py-2.5 text-sm text-ink-900 placeholder:text-ink-500 transition-colors duration-150 ease-emphasis focus:border-brand-600 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-ink-100 disabled:text-ink-500';

interface FieldProps {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  className?: string;
  children: React.ReactNode;
}

export function Field({ label, htmlFor, error, hint, required, className, children }: FieldProps) {
  return (
    <div className={twMerge('flex flex-col gap-1.5', className)}>
      <label htmlFor={htmlFor} className="text-sm font-semibold text-ink-700">
        {label}
        {required && <span className="ml-0.5 text-danger-600">*</span>}
      </label>
      {children}
      {error ?
      <p className="text-xs font-medium text-danger-600">{error}</p> :
      hint ?
      <p className="text-xs text-ink-500">{hint}</p> :
      null}
    </div>);

}

export const Input = React.forwardRef<
  HTMLInputElement,
  React.InputHTMLAttributes<HTMLInputElement> & {invalid?: boolean;}>(
  function Input({ className, invalid, ...rest }, ref) {
    return (
      <input
        ref={ref}
        aria-invalid={invalid || undefined}
        className={twMerge(CONTROL, invalid ? 'border-danger-600' : 'border-ink-200', className)}
        {...rest} />);


  });

export const Textarea = React.forwardRef<
  HTMLTextAreaElement,
  React.TextareaHTMLAttributes<HTMLTextAreaElement> & {invalid?: boolean;}>(
  function Textarea({ className, invalid, ...rest }, ref) {
    return (
      <textarea
        ref={ref}
        aria-invalid={invalid || undefined}
        className={twMerge(
          CONTROL,
          'min-h-[110px] resize-y leading-relaxed',
          invalid ? 'border-danger-600' : 'border-ink-200',
          className
        )}
        {...rest} />);


  });

export const Select = React.forwardRef<
  HTMLSelectElement,
  React.SelectHTMLAttributes<HTMLSelectElement> & {invalid?: boolean;}>(
  function Select({ className, invalid, children, ...rest }, ref) {
    return (
      <select
        ref={ref}
        aria-invalid={invalid || undefined}
        className={twMerge(
          CONTROL,
          'appearance-none bg-[length:16px] pr-9',
          invalid ? 'border-danger-600' : 'border-ink-200',
          className
        )}
        style={{
          backgroundImage:
          "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' viewBox='0 0 24 24' fill='none' stroke='%2364748b' stroke-width='2.5' stroke-linecap='round'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")",
          backgroundRepeat: 'no-repeat',
          backgroundPosition: 'right 10px center'
        }}
        {...rest}>
        
      {children}
    </select>);

  });