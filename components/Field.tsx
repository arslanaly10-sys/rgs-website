"use client";

import { forwardRef, type InputHTMLAttributes } from "react";

export const fieldInput =
  "h-12 w-full rounded-md border bg-black px-4 text-bone outline-none placeholder:text-steel-400 focus:border-amber aria-[invalid=true]:border-tag-red";

/** Labelled text input: visible label, required marker, and its own error under the field. */
export const Field = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement> & { id: string; label: string; error?: string; ltr?: boolean }>(
  function Field({ id, label, error, ltr, required, className, ...rest }, ref) {
    return (
      <div>
        <label htmlFor={id} className="mb-2 block text-sm text-bone/85">
          {label}
          {required && (
            <span className="ms-1 text-amber" aria-hidden>
              *
            </span>
          )}
        </label>
        <input
          ref={ref}
          id={id}
          aria-required={required || undefined}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${id}-err` : undefined}
          dir={ltr ? "ltr" : undefined}
          className={`${fieldInput} ${error ? "border-tag-red" : "border-steel-600"} ${ltr ? "rtl:text-right" : ""} ${className ?? ""}`}
          {...rest}
        />
        {error && (
          <p id={`${id}-err`} className="mt-1.5 text-sm text-tag-red">
            {error}
          </p>
        )}
      </div>
    );
  },
);
