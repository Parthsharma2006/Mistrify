"use client";

import React from "react";

interface InputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  helperText?: string;
  error?: string;
  leftIcon?: React.ReactNode;
}

export function Input({
  label,
  helperText,
  error,
  leftIcon,
  className = "",
  id,
  ...props
}: InputProps) {
  const inputId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={inputId}
          className="block text-xs font-semibold text-[#111022] tracking-wide"
        >
          {label}
        </label>
      )}
      <div className="relative flex items-center">
        {leftIcon && (
          <span className="absolute left-3.5 text-[#7B7890] pointer-events-none flex items-center">
            {leftIcon}
          </span>
        )}
        <input
          id={inputId}
          className={`w-full rounded-2xl bg-white border text-sm text-[#111022] placeholder:text-[#A19EB3] py-3 min-h-[48px] shadow-[0_1px_2px_rgba(17,16,34,0.02)] transition-all focus:outline-none focus:ring-3 focus:ring-[#5925DC]/12 ${
            leftIcon ? "pl-10 pr-4" : "px-4"
          } ${
            error
              ? "border-[#DC3E3E] focus:border-[#DC3E3E]"
              : "border-black/[0.09] focus:border-[#5925DC]"
          } ${className}`}
          {...props}
        />
      </div>
      {error && <p className="text-xs font-medium text-[#DC3E3E]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#64617A]">{helperText}</p>
      )}
    </div>
  );
}

interface TextAreaProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  helperText?: string;
  error?: string;
}

export function TextArea({
  label,
  helperText,
  error,
  className = "",
  id,
  ...props
}: TextAreaProps) {
  const areaId = id || props.name;
  return (
    <div className="space-y-1.5">
      {label && (
        <label
          htmlFor={areaId}
          className="block text-xs font-semibold text-[#111022] tracking-wide"
        >
          {label}
        </label>
      )}
      <textarea
        id={areaId}
        className={`w-full rounded-2xl bg-white border text-sm text-[#111022] placeholder:text-[#A19EB3] p-4 shadow-[0_1px_2px_rgba(17,16,34,0.02)] transition-all focus:outline-none focus:ring-3 focus:ring-[#5925DC]/12 resize-none ${
          error
            ? "border-[#DC3E3E] focus:border-[#DC3E3E]"
            : "border-black/[0.09] focus:border-[#5925DC]"
        } ${className}`}
        {...props}
      />
      {error && <p className="text-xs font-medium text-[#DC3E3E]">{error}</p>}
      {!error && helperText && (
        <p className="text-xs text-[#64617A]">{helperText}</p>
      )}
    </div>
  );
}
