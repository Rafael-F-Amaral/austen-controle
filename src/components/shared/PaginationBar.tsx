import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationBarProps {
  currentPage: number;
  totalPages: number;
  totalItems: number;
  itemsPerPage: number;
  itemLabel: string;
  onPageChange: (page: number) => void;
}

export function PaginationBar({
  currentPage,
  totalPages,
  totalItems,
  itemsPerPage,
  itemLabel,
  onPageChange,
}: PaginationBarProps) {
  if (totalItems === 0) return null;

  return (
    <div className="bg-[#FCFBF8] border-t border-[#D6D1C6] px-4 py-3 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs select-none">
      <span className="text-[#4A5560] tabular-nums">
        Exibindo <span className="text-[#182026] font-semibold">{(currentPage - 1) * itemsPerPage + 1}</span> a{' '}
        <span className="text-[#182026] font-semibold">{Math.min(currentPage * itemsPerPage, totalItems)}</span> de{' '}
        <span className="text-[#1C6E68] font-semibold">{totalItems}</span> {itemLabel}
      </span>

      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={() => onPageChange(Math.max(1, currentPage - 1))}
          disabled={currentPage === 1}
          className="px-2.5 py-1.5 rounded-md bg-[#F7F5F0] border border-[#D6D1C6] text-[#182026] hover:bg-[#E1DDD3] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-[color,background-color,border-color] cursor-pointer text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6E68]"
        >
          <ChevronLeft size={14} />
          <span>Anterior</span>
        </button>

        <div className="flex items-center gap-1">
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
            <button
              key={page}
              type="button"
              onClick={() => onPageChange(page)}
              aria-current={currentPage === page ? 'page' : undefined}
              className={`w-7 h-7 rounded-md text-xs font-semibold tabular-nums flex items-center justify-center transition-[color,background-color,border-color] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6E68] ${
                currentPage === page
                  ? 'bg-[#16202A] text-[#F3F4F6] border border-[#16202A]'
                  : 'bg-[#F7F5F0] border border-[#D6D1C6] text-[#4A5560] hover:text-[#182026] hover:bg-[#E1DDD3]'
              }`}
            >
              {page}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => onPageChange(Math.min(totalPages, currentPage + 1))}
          disabled={currentPage === totalPages}
          className="px-2.5 py-1.5 rounded-md bg-[#F7F5F0] border border-[#D6D1C6] text-[#182026] hover:bg-[#E1DDD3] disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-1 transition-[color,background-color,border-color] cursor-pointer text-xs font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1C6E68]"
        >
          <span>Próxima</span>
          <ChevronRight size={14} />
        </button>
      </div>
    </div>
  );
}
