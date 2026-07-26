import type { InputHTMLAttributes } from "react";
import { Search } from "lucide-react";

import { colors, fontFamily, radius } from "../styles/theme";

type SearchInputProps = InputHTMLAttributes<HTMLInputElement>;

const ICON_COLOR = "#2C3C52";

function SearchInput({ style, ...rest }: SearchInputProps) {
  return (
    <div style={{ position: "relative", width: "100%" }}>
      <Search
        size={16}
        color={ICON_COLOR}
        style={{
          position: "absolute",
          left: "16px",
          top: "50%",
          transform: "translateY(-50%)",
          pointerEvents: "none",
        }}
      />
      <input
        {...rest}
        style={{
          boxSizing: "border-box",
          width: "100%",
          height: "44px",
          padding: "0 16px 0 44px",
          border: `1.27px solid ${colors.border}`,
          borderRadius: radius.md,
          fontFamily: fontFamily.heading,
          fontWeight: 400,
          fontSize: "14px",
          color: colors.foreground,
          outline: "none",
          ...style,
        }}
      />
    </div>
  );
}

export default SearchInput;
