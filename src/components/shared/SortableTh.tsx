import { ArrowUpDown, ArrowUp, ArrowDown } from 'lucide-react';

interface SortableThProps<T extends string> {
  field: T;
  label: string;
  activeField: T;
  direction: 'asc' | 'desc';
  onSort: (field: T) => void;
  className?: string;
  align?: 'left' | 'center' | 'right';
  iconSizeClass?: string;
  title?: string;
  wrapLabel?: boolean;
}

export function SortableTh<T extends string>({
  field,
  label,
  activeField,
  direction,
  onSort,
  className = '',
  align = 'left',
  iconSizeClass = 'w-3 h-3',
  title,
  wrapLabel = true,
}: SortableThProps<T>) {
  const isActive = activeField === field;
  const justifyClass =
    align === 'center' ? 'justify-center' : align === 'right' ? 'justify-end' : 'justify-between';

  return (
    <th onClick={() => onSort(field)} title={title} className={className}>
      <div className={`flex items-center ${justifyClass} gap-1`}>
        <span className={wrapLabel ? 'whitespace-normal leading-tight' : undefined}>{label}</span>
        {isActive ? (
          direction === 'asc' ? (
            <ArrowUp className={`${iconSizeClass} text-purple-400 shrink-0`} />
          ) : (
            <ArrowDown className={`${iconSizeClass} text-purple-400 shrink-0`} />
          )
        ) : (
          <ArrowUpDown className={`${iconSizeClass} text-zinc-600 shrink-0`} />
        )}
      </div>
    </th>
  );
}
