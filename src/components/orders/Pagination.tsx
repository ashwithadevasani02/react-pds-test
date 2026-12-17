import { ChevronLeftIcon, ChevronRightIcon } from '../ui/icons';

interface PaginationProps {
  page: number;
  totalPages: number;
  onPageChange: (page: number) => void;
}

export function Pagination({ page, totalPages, onPageChange }: PaginationProps) {
  const buttonClass =
    'inline-flex items-center gap-1 rounded-md border border-gray-300 px-3 py-1.5 text-sm font-medium hover:bg-gray-50 focus-visible:outline-2 focus-visible:outline-purple-600 disabled:cursor-not-allowed disabled:opacity-50 dark:border-gray-700 dark:hover:bg-gray-800';

  return (
    <nav aria-label="Pagination" className="flex items-center gap-2">
      <button
        type="button"
        className={buttonClass}
        onClick={() => onPageChange(page - 1)}
        disabled={page <= 1}
      >
        <ChevronLeftIcon className="size-4" />
        Previous
      </button>
      <span className="px-2 text-sm text-gray-600 dark:text-gray-400" aria-current="page">
        Page {page} of {totalPages}
      </span>
      <button
        type="button"
        className={buttonClass}
        onClick={() => onPageChange(page + 1)}
        disabled={page >= totalPages}
      >
        Next
        <ChevronRightIcon className="size-4" />
      </button>
    </nav>
  );
}
