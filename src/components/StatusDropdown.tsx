import { useState } from "react";
import { ChevronDown } from "lucide-react";

import { colors, fontFamily, radius } from "../styles/theme";

export interface StatusDropdownOption<T extends string> {
  value: T;
  label: string;
  backgroundColor: string;
  color: string;
}

interface StatusDropdownProps<T extends string> {
  value: T;
  options: StatusDropdownOption<T>[];
  onChange: (value: T) => void;
  width?: string;
  align?: "left" | "right";
  disabled?: boolean;
}

function StatusDropdown<T extends string>({
  value,
  options,
  onChange,
  width = "110px",
  align = "left",
  disabled = false,
}: StatusDropdownProps<T>) {
  const [isOpen, setIsOpen] = useState(false);
  const current = options.find((option) => option.value === value) ?? options[0];
  const positionStyle = align === "right" ? { right: 0 } : { left: 0 };

  return (
    <div style={{ position: "relative", display: "inline-flex" }}>
      <button
        onClick={() => !disabled && setIsOpen((prev) => !prev)}
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: "4px",
          width,
          boxSizing: "border-box",
          padding: "2px 10px",
          borderRadius: radius.pill,
          border: "none",
          fontFamily: fontFamily.heading,
          fontWeight: 600,
          fontSize: "12px",
          cursor: disabled ? "not-allowed" : "pointer",
          opacity: disabled ? 0.6 : 1,
          backgroundColor: current.backgroundColor,
          color: current.color,
        }}
      >
        {current.label}
        <ChevronDown size={13} color={current.color} strokeWidth={1.5} />
      </button>

      {isOpen && (
        <>
          <div onClick={() => setIsOpen(false)} style={{ position: "fixed", inset: 0, zIndex: 10 }} />
          <div
            style={{
              position: "absolute",
              top: "28px",
              ...positionStyle,
              width,
              backgroundColor: colors.card,
              borderRadius: "12px",
              overflow: "hidden",
              boxShadow: "0px 10px 15px rgba(15, 23, 42, 0.1)",
              zIndex: 20,
            }}
          >
            {options.map((option) => (
              <button
                key={option.value}
                onClick={() => {
                  onChange(option.value);
                  setIsOpen(false);
                }}
                style={{
                  display: "flex",
                  width: "100%",
                  boxSizing: "border-box",
                  justifyContent: "center",
                  alignItems: "center",
                  padding: "8px 10px",
                  border: "none",
                  backgroundColor: option.backgroundColor,
                  color: option.color,
                  fontFamily: fontFamily.heading,
                  fontWeight: 600,
                  fontSize: "12px",
                  cursor: "pointer",
                }}
              >
                {option.label}
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default StatusDropdown;
