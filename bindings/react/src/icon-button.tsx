import type { ButtonHTMLAttributes } from "react";

export type IconButtonVariant = "ghost" | "secondary" | "muted";
export type IconButtonSize = "sm" | "md" | "lg";

export type IconButtonProps = Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label"> & {
  variant?: IconButtonVariant;
  size?: IconButtonSize;
  label: string;
};

export function IconButton({
  variant = "ghost",
  size = "md",
  label,
  type = "button",
  ...props
}: IconButtonProps) {
  return (
    <button
      {...props}
      type={type}
      data-component="icon-button"
      data-variant={variant}
      data-size={size}
      aria-label={label}
    />
  );
}
