import type { CSSProperties, MouseEvent, ReactNode } from "react";

import { colors, radius } from "../styles/theme";

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  width?: string;
  padding?: string;
  children: ReactNode;
}

const backdropStyle: CSSProperties = {
  position: "fixed",
  top: 0,
  left: 0,
  right: 0,
  bottom: 0,
  backgroundColor: "rgba(15, 23, 42, 0.5)",
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  zIndex: 50,
};

function Modal({ isOpen, onClose, width = "384px", padding = "32px", children }: ModalProps) {
  if (!isOpen) return null;

  const stopPropagation = (e: MouseEvent) => e.stopPropagation();

  return (
    <div style={backdropStyle} onClick={onClose}>
      <div
        onClick={stopPropagation}
        style={{
          boxSizing: "border-box",
          width,
          maxWidth: width,
          padding,
          backgroundColor: colors.card,
          border: `1.27px solid ${colors.border}`,
          boxShadow: "0px 10px 15px rgba(15, 23, 42, 0.1), 0px 1px 2px rgba(15, 23, 42, 0.05)",
          borderRadius: radius.lg,
          textAlign: "center",
        }}
      >
        {children}
      </div>
    </div>
  );
}

export default Modal;
