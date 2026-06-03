"use client";
import type { LucideIcon } from "lucide-react";
import { Slot } from "radix-ui";
import type { ComponentProps } from "react";

const variants = {
  primary: "border-focus bg-focus text-on-focus hover:opacity-90 active:opacity-75",
  secondary: "border-divider hover:border-secondary active:bg-divider",
  plain: "border-transparent hover:bg-tile active:bg-divider",
};

const sizes = {
  default: "min-h-12 gap-[8px] px-[12px] [overflow-wrap:anywhere]",
  icon: "size-[44px]",
};

type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  asChild?: boolean;
} & (
  | { size?: "default"; icon?: LucideIcon }
  | { size: "icon"; icon: LucideIcon; "aria-label": string }
);

export function Button({
  size = "default", variant = size === "icon" ? "plain" : "primary",
  icon: Icon, asChild, className = "", children, ...rest
}: ButtonProps) {
  const Component = asChild ? Slot.Root : "button";
  return (
    <Component
      type={asChild ? undefined : "button"}
      title={size === "icon" ? rest["aria-label"] : undefined}
      {...rest}
      className={`flex shrink-0 items-center justify-center rounded-lg border font-semibold disabled:pointer-events-none disabled:opacity-40 ${sizes[size]} ${variants[variant]} ${className}`}
    >
      {Icon && <Icon size={size === "icon" ? 22 : 18} aria-hidden />}
      <Slot.Slottable>{children}</Slot.Slottable>
    </Component>
  );
}
