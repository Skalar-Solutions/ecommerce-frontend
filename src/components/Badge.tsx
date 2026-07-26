import type { CSSProperties, ReactNode } from "react";

import { colors, fontFamily, radius } from "../styles/theme";

type BadgeVariant = "success" | "warning" | "danger" | "primary";

interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  style?: CSSProperties;
}

const VARIANT_STYLES: Record<BadgeVariant, { backgroundColor: string; color: string }> = {
  success: { backgroundColor: colors.success, color: colors.successForeground },
  warning: { backgroundColor: colors.warning, color: colors.warningForeground },
  danger: { backgroundColor: colors.danger, color: colors.dangerForeground },
  primary: { backgroundColor: colors.primaryLight, color: colors.primary },
};

function Badge({ variant = "primary", children, style }: BadgeProps) {
  const variantStyle = VARIANT_STYLES[variant];

  return (
    <span
      style={{
        display: "inline-flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "2px 10px",
        borderRadius: radius.pill,
        fontFamily: fontFamily.heading,
        fontWeight: 600,
        fontSize: "12px",
        lineHeight: "16px",
        ...variantStyle,
        ...style,
      }}
    >
      {children}
    </span>
  );
}

export default Badge;
