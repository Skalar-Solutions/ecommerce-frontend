import type { CSSProperties } from "react";
import { Minus, Plus } from "lucide-react";

import { colors, fontFamily, radius } from "../styles/theme";

interface QuantityStepperProps {
  value: number;
  onChange: (value: number) => void;
  min?: number;
  max?: number;
  disabled?: boolean;
}

function QuantityStepper({ value, onChange, min = 1, max, disabled }: QuantityStepperProps) {
  const canDecrease = !disabled && value > min;
  const canIncrease = !disabled && (max === undefined || value < max);

  const buttonStyle = (enabled: boolean): CSSProperties => ({
    width: "44px",
    height: "44px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    border: "none",
    background: "none",
    cursor: enabled ? "pointer" : "not-allowed",
    opacity: enabled ? 1 : 0.4,
  });

  return (
    <div
      style={{
        display: "inline-flex",
        alignItems: "center",
        boxSizing: "border-box",
        backgroundColor: colors.card,
        border: `1.27px solid ${colors.border}`,
        borderRadius: radius.md,
      }}
    >
      <button
        type="button"
        onClick={() => canDecrease && onChange(value - 1)}
        disabled={!canDecrease}
        style={buttonStyle(canDecrease)}
      >
        <Minus size={16} color={colors.iconDefault} />
      </button>
      <span
        style={{
          minWidth: "24px",
          textAlign: "center",
          fontFamily: fontFamily.heading,
          fontWeight: 600,
          fontSize: "16px",
          color: colors.foreground,
        }}
      >
        {value}
      </span>
      <button
        type="button"
        onClick={() => canIncrease && onChange(value + 1)}
        disabled={!canIncrease}
        style={buttonStyle(canIncrease)}
      >
        <Plus size={16} color={colors.iconDefault} />
      </button>
    </div>
  );
}

export default QuantityStepper;
