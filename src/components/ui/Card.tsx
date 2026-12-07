import React from "react";

interface CardProps extends React.HTMLAttributes<HTMLDivElement> {
  interactive?: boolean;
  padding?: "none" | "sm" | "md" | "lg";
}

export function Card({
  children,
  interactive = false,
  padding = "md",
  className = "",
  ...props
}: CardProps) {
  const pads = {
    none: "",
    sm: "p-3.5",
    md: "p-4",
    lg: "p-5",
  };

  return (
    <div
      className={`bg-white rounded-[20px] border border-black/[0.06] shadow-card ${
        interactive
          ? "transition-all duration-200 hover:shadow-card-hover hover:border-[#5925DC]/20 active:scale-[0.99] cursor-pointer"
          : ""
      } ${pads[padding]} ${className}`}
      {...props}
    >
      {children}
    </div>
  );
}
