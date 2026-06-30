import React, { useState } from 'react';

/**
 * Password input with a show/hide toggle button.
 * Accepts the same props you'd pass to a normal <input>, minus `type`.
 */
export default function PasswordInput({ className = 'input', ...props }) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="relative">
      <input
        {...props}
        type={visible ? 'text' : 'password'}
        className={`${className} pr-10`}
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        aria-label={visible ? 'Hide password' : 'Show password'}
        className="absolute inset-y-0 right-0 flex items-center px-3 text-gray-400 hover:text-gray-600"
      >
        {visible ? (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M3 3l18 18" />
            <path d="M10.58 10.58a2 2 0 0 0 2.83 2.83" />
            <path d="M9.36 5.14A9.7 9.7 0 0 1 12 4.8c4.5 0 8.27 3 9.5 7.2a10.6 10.6 0 0 1-2.16 3.84M6.6 6.6C4.4 8.1 2.8 10.4 2.5 12c.8 3.4 4.2 7.2 9.5 7.2 1.18 0 2.28-.2 3.27-.56" />
          </svg>
        ) : (
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" className="w-5 h-5">
            <path d="M2.5 12C3.75 7.8 7.5 4.8 12 4.8s8.25 3 9.5 7.2c-1.25 4.2-5 7.2-9.5 7.2s-8.25-3-9.5-7.2Z" />
            <circle cx="12" cy="12" r="3" />
          </svg>
        )}
      </button>
    </div>
  );
}
