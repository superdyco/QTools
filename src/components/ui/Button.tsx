import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export type ButtonVariant = "primary" | "secondary" | "ghost";
export type ButtonSize = "sm" | "md" | "lg";

const VARIANTS: Record<ButtonVariant, string> = {
  // Full-width submit buttons — Short URL's 「縮短網址」, Compress's 「開始壓縮」.
  primary:
    "border border-transparent bg-accent text-accent-ink font-semibold disabled:cursor-default disabled:opacity-60",
  // Outlined actions — the 「接著可以」 chips, 「複製」 buttons.
  secondary:
    "border border-line bg-surface text-ink font-medium hover:border-line-2",
  // Text-only actions — the back link, 「進階設定」 toggles.
  ghost:
    "border border-transparent bg-transparent text-ink-2 hover:text-ink p-0",
};

const SIZES: Record<ButtonSize, string> = {
  sm: "rounded-[10px] px-3 py-[7px] text-[13px]",
  md: "rounded-[11px] px-[15px] py-[9px] text-[13.5px]",
  lg: "rounded-[12px] px-4 py-[13px] text-[14.5px]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  fullWidth?: boolean;
}

export function Button({
  variant = "secondary",
  size = "md",
  fullWidth = false,
  className,
  type = "button",
  ...props
}: ButtonProps) {
  return (
    <button
      type={type}
      className={cn(
        "cursor-pointer whitespace-nowrap transition-colors",
        VARIANTS[variant],
        // `ghost` carries its own (zero) padding, so skip the size preset.
        variant === "ghost" ? "text-[13px]" : SIZES[size],
        fullWidth && "w-full",
        className,
      )}
      {...props}
    />
  );
}
