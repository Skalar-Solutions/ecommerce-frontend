import type { InputHTMLAttributes, ReactNode } from "react";

import { colors, fontFamily, radius } from "../styles/theme";

interface TextInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: ReactNode;
  error?: string;
}

function TextInput({ label, error, style, ...rest }: TextInputProps) {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "6px" }}>
      {label && (
        <label
          style={{
            fontFamily: fontFamily.heading,
            fontWeight: 500,
            fontSize: "14px",
            color: colors.foreground,
          }}
        >
          {label}
        </label>
      )}
      <input
        {...rest}
        style={{
          boxSizing: "border-box",
          width: "100%",
          height: "44px",
          padding: "0 16px",
          border: `1.27px solid ${error ? colors.dangerForeground : colors.border}`,
          borderRadius: radius.sm,
          fontFamily: fontFamily.heading,
          fontWeight: 400,
          fontSize: "16px",
          color: colors.foreground,
          outline: "none",
          ...style,
        }}
      />
      {error && (
        <span style={{ color: colors.dangerForeground, fontSize: "13px", fontWeight: 400 }}>{error}</span>
      )}
    </div>
  );
}

export default TextInput;
