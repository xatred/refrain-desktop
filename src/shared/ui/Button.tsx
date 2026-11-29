import { forwardRef } from "react";

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?:
    | "primary"
    | "ghost"
    | "secondary"
    | "outline"
    | "glass"
    | "glass-primary"
    | "glass-action";
  size?: "default" | "sm" | "lg" | "icon";
}

const variantClasses: Record<NonNullable<ButtonProps["variant"]>, string> = {
  primary:
    "bg-black/[0.06] dark:bg-white/[0.1] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] active:bg-black/[0.14] dark:active:bg-white/[0.07] text-text-primary font-medium border border-black/[0.08] dark:border-white/[0.1] shadow-xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary/40 focus-visible:ring-offset-1 focus-visible:ring-offset-bg-primary",
  secondary:
    "bg-border-alpha-14 text-text-primary hover:bg-border-alpha-33 border border-transparent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary/70 focus-visible:ring-offset-1 focus-visible:ring-offset-bg-primary",
  outline:
    "border border-border-alpha-14 bg-transparent text-text-primary hover:bg-border-alpha-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary/70 focus-visible:ring-offset-1 focus-visible:ring-offset-bg-primary",
  ghost:
    "bg-transparent text-text-secondary hover:text-text-primary border border-transparent hover:bg-border-alpha-14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary/70 focus-visible:ring-offset-1 focus-visible:ring-offset-bg-primary",
  glass:
    "bg-white/[0.08] hover:bg-white/[0.14] active:bg-white/[0.06] text-text-primary border border-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 dark:focus-visible:ring-white/20",
  "glass-primary":
    "bg-black/[0.06] dark:bg-white/[0.1] hover:bg-black/[0.1] dark:hover:bg-white/[0.16] active:bg-black/[0.14] dark:active:bg-white/[0.07] text-text-primary font-medium border border-black/[0.08] dark:border-white/[0.1] shadow-xs hover:shadow-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-text-primary/40",
  "glass-action":
    "bg-white/[0.08] hover:bg-white/[0.14] active:bg-white/[0.06] text-text-primary border border-white/[0.08] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black/20 dark:focus-visible:ring-white/20",
};

const sizeClasses: Record<NonNullable<ButtonProps["size"]>, string> = {
  default: "h-[36px] px-[16px] py-[6px] text-[13.5px]",
  sm: "h-[32px] px-[12px] text-[12.5px]",
  lg: "h-[42px] px-[20px] text-[14px]",
  icon: "h-[36px] w-[36px]",
};

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = "primary",
      size = "default",
      className = "",
      children,
      ...rest
    },
    ref,
  ) => (
    <button
      ref={ref}
      className={`inline-flex items-center justify-center gap-[8px] rounded-control text-[13.5px] font-[400] transition-colors duration-150 active:scale-[0.96] disabled:pointer-events-none disabled:bg-black/[0.06] dark:disabled:bg-white/[0.07] disabled:text-text-tertiary disabled:border-transparent disabled:shadow-none cursor-pointer ${
        variantClasses[variant]
      } ${sizeClasses[size]} ${className}`.trim()}
      style={{
        letterSpacing: "0",
        lineHeight: "normal",
      }}
      {...rest}
    >
      {children}
    </button>
  ),
);

Button.displayName = "Button";

export default Button;
