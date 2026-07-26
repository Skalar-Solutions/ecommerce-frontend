import type { CSSProperties, ReactNode } from "react";

import { colors, fontFamily, radius } from "../styles/theme";

interface CardProps {
  title?: string;
  children?: ReactNode;
  style?: CSSProperties;
}

const baseStyle: CSSProperties = {
  boxSizing: "border-box",
  padding: "24px",
  backgroundColor: colors.card,
  border: `1.27px solid ${colors.border}`,
  boxShadow: "0px 1px 2px rgba(15, 23, 42, 0.05)",
  borderRadius: radius.lg,
};

function Card({ title, children, style }: CardProps) {
  return (
    <div style={{ ...baseStyle, ...style }}>
      {title && (
        <h2
          style={{
            margin: 0,
            marginBottom: children ? "16px" : 0,
            fontFamily: fontFamily.heading,
            fontWeight: 600,
            fontSize: "18px",
            lineHeight: "28px",
            color: colors.foreground,
          }}
        >
          {title}
        </h2>
      )}
      {children}
    </div>
  );
}

export default Card;
