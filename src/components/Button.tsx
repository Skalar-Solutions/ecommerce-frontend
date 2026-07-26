import { cloneElement, isValidElement, useState, type ButtonHTMLAttributes, type ReactElement, type ReactNode } from "react";

import { colors, fontFamily, radius } from "../styles/theme";

type ButtonVariant = "primary" | "outline" | "secondary";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  icon?: ReactElement<{ size?: number; color?: string }>;
  children: ReactNode;
}

interface VariantStyle {
  bg: [normal: string, hover: string, active: string];
  border?: string;
  color: string;
  padding: string;
  fontSize: string;
}

const VARIANT_STYLES: Record<ButtonVariant, VariantStyle> = {
  primary: {
    bg: [colors.primary, colors.primaryHover, colors.primaryActive],
    color: "#FFFFFF",
    padding: "14px 28px",
    fontSize: "16px",
  },
  outline: {
    bg: [colors.card, colors.background, colors.muted],
    border: colors.border,
    color: colors.foreground,
    padding: "10px 20px",
    fontSize: "14px",
  },
  secondary: {
    bg: [colors.accent, colors.primaryLightHover, colors.primaryLightActive],
    border: colors.primaryLightActive,
    color: colors.accentForeground,
    padding: "10px 20px",
    fontSize: "14px",
  },
};

function Button({ variant = "primary", icon, children, disabled, style, ...rest }: ButtonProps) {
  const [state, setState] = useState<"normal" | "hover" | "active">("normal");
  const variantStyle = VARIANT_STYLES[variant];
  const backgroundColor = disabled
    ? colors.muted
    : state === "active"
      ? variantStyle.bg[2]
      : state === "hover"
        ? variantStyle.bg[1]
        : variantStyle.bg[0];
  const color = disabled ? colors.mutedForeground : variantStyle.color;

  const renderedIcon =
    icon && isValidElement(icon) ? cloneElement(icon, { size: 18, color }) : null;

  return (
    <button
      {...rest}
      disabled={disabled}
      onMouseEnter={() => setState("hover")}
      onMouseLeave={() => setState("normal")}
      onMouseDown={() => setState("active")}
      onMouseUp={() => setState("hover")}
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        gap: "8px",
        padding: variantStyle.padding,
        borderRadius: radius.md,
        border: variantStyle.border ? `1.27px solid ${variantStyle.border}` : "none",
        backgroundColor,
        color,
        fontFamily: fontFamily.heading,
        fontWeight: 600,
        fontSize: variantStyle.fontSize,
        cursor: disabled ? "not-allowed" : "pointer",
        opacity: disabled ? 0.6 : 1,
        ...style,
      }}
    >
      {renderedIcon}
      {children}
    </button>
  );
}

export default Button;
