import type { CSSProperties } from "react";
import { ChevronLeft, ChevronRight, MoreHorizontal } from "lucide-react";

import { colors, fontFamily } from "../styles/theme";

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

function buildPageList(current: number, total: number): (number | "ellipsis")[] {
  if (total <= 5) return Array.from({ length: total }, (_, i) => i + 1);
  const pages: (number | "ellipsis")[] = [1];
  if (current > 3) pages.push("ellipsis");
  const start = Math.max(2, current - 1);
  const end = Math.min(total - 1, current + 1);
  for (let p = start; p <= end; p++) pages.push(p);
  if (current < total - 2) pages.push("ellipsis");
  pages.push(total);
  return pages;
}

const paginationButtonBase: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  gap: "4px",
  padding: "8px 12px",
  borderRadius: "8px",
  border: "none",
  background: "none",
  fontFamily: fontFamily.body,
  fontWeight: 500,
  fontSize: "14px",
};

const pageNumberButtonBase: CSSProperties = {
  display: "flex",
  alignItems: "center",
  justifyContent: "center",
  width: "36px",
  height: "36px",
  borderRadius: "8px",
  backgroundColor: "transparent",
  fontFamily: fontFamily.body,
  fontWeight: 500,
  fontSize: "14px",
  cursor: "pointer",
};

function Pagination({ currentPage, totalPages, onPageChange }: PaginationProps) {
  if (totalPages <= 1) return null;

  const pageList = buildPageList(currentPage, totalPages);

  return (
    <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: "4px", paddingTop: "24px" }}>
      <button
        onClick={() => onPageChange(currentPage - 1)}
        disabled={currentPage <= 1}
        style={{
          ...paginationButtonBase,
          cursor: currentPage <= 1 ? "default" : "pointer",
          color: currentPage <= 1 ? colors.paginationDisabled : colors.paginationInactive,
        }}
      >
        <ChevronLeft size={16} color={currentPage <= 1 ? colors.paginationDisabled : colors.paginationInactive} />
        Previous
      </button>

      {pageList.map((item, idx) =>
        item === "ellipsis" ? (
          <div key={`ellipsis-${idx}`} style={pageNumberButtonBase}>
            <MoreHorizontal size={16} color={colors.paginationInactive} />
          </div>
        ) : (
          <button
            key={item}
            onClick={() => onPageChange(item)}
            style={{
              ...pageNumberButtonBase,
              border: item === currentPage ? `1px solid ${colors.primary}` : "1px solid transparent",
              color: item === currentPage ? colors.primary : colors.paginationInactive,
            }}
          >
            {item}
          </button>
        )
      )}

      <button
        onClick={() => onPageChange(currentPage + 1)}
        disabled={currentPage >= totalPages}
        style={{
          ...paginationButtonBase,
          cursor: currentPage >= totalPages ? "default" : "pointer",
          color: currentPage >= totalPages ? colors.paginationDisabled : "#000000",
        }}
      >
        Next
        <ChevronRight size={16} color={currentPage >= totalPages ? colors.paginationDisabled : "#000000"} />
      </button>
    </div>
  );
}

export default Pagination;
