import { useState, useEffect } from 'react';
import { Calendar, ChevronLeft, ChevronRight } from 'lucide-react';
import { formatIsoDateBR } from '../../lib/dateUtils';

interface DatePickerDropdownProps {
  selectedDate: string;
  onSelectDate: (isoDate: string) => void;
  containerClassName: string;
  dropdownClassName?: string;
  buttonLabel?: string;
  showTodayButton?: boolean;
  todayIso?: string;
  renderTrigger?: (props: { isOpen: boolean; toggle: () => void; formattedDate: string }) => React.ReactNode;
}

function getDaysInMonth(year: number, month: number): number {
  return new Date(year, month + 1, 0).getDate();
}

function getFirstDayOfMonth(year: number, month: number): number {
  return new Date(year, month, 1).getDay();
}

export function DatePickerDropdown({
  selectedDate,
  onSelectDate,
  containerClassName,
  dropdownClassName = 'absolute top-full left-0 mt-2 p-3 bg-[#F7F5F0] border border-[#D6D1C6] rounded-lg shadow-sm z-50 w-64 select-none',
  showTodayButton = false,
  todayIso = new Date().toISOString().split('T')[0],
  renderTrigger,
}: DatePickerDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [currentMonthView, setCurrentMonthView] = useState(new Date().getMonth());
  const [currentYearView, setCurrentYearView] = useState(new Date().getFullYear());

  useEffect(() => {
    if (selectedDate) {
      const parts = selectedDate.split('-');
      if (parts.length === 3) {
        setCurrentYearView(parseInt(parts[0], 10));
        setCurrentMonthView(parseInt(parts[1], 10) - 1);
      }
    }
  }, [selectedDate]);

  useEffect(() => {
    if (!isOpen) return;
    const handleOutsideClick = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.${containerClassName}`)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, [isOpen, containerClassName]);

  const handleDaySelect = (day: number) => {
    const yStr = String(currentYearView);
    const mStr = String(currentMonthView + 1).padStart(2, '0');
    const dStr = String(day).padStart(2, '0');
    onSelectDate(`${yStr}-${mStr}-${dStr}`);
    setIsOpen(false);
  };

  const formattedDate = formatIsoDateBR(selectedDate);

  return (
    <div className={`relative ${containerClassName} flex items-center`}>
      {renderTrigger ? (
        renderTrigger({ isOpen, toggle: () => setIsOpen((v) => !v), formattedDate })
      ) : (
        <>
          <button
            type="button"
            onClick={() => setIsOpen((v) => !v)}
            className="flex items-center gap-2 text-[#1E293B] text-xs font-mono font-bold cursor-pointer hover:text-[#182026]"
          >
            <Calendar className="w-4 h-4 text-purple-400 shrink-0" />
            <span>{formattedDate}</span>
          </button>

          {showTodayButton && (
            <button
              type="button"
              onClick={() => onSelectDate(todayIso)}
              className={`ml-3 px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase transition-colors cursor-pointer shrink-0 ${
                selectedDate === todayIso
                  ? 'bg-[#7B2CBF] text-[#182026]'
                  : 'bg-[#E5E1D8] text-[#334155] hover:text-[#182026] hover:bg-[#E2E8F0]'
              }`}
              title="Voltar para a data de hoje"
            >
              {selectedDate === todayIso ? 'HOJE' : 'IR P/ HOJE'}
            </button>
          )}
        </>
      )}

      {isOpen && (
        <div className={dropdownClassName}>
          <div className="flex items-center justify-between mb-2">
            <button
              type="button"
              onClick={() => {
                if (currentMonthView === 0) {
                  setCurrentMonthView(11);
                  setCurrentYearView((prev) => prev - 1);
                } else {
                  setCurrentMonthView((prev) => prev - 1);
                }
              }}
              className="p-1 hover:bg-[#E5E1D8] rounded text-[#64748B] hover:text-[#182026] transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="text-xs font-bold text-[#1E293B] capitalize">
              {new Date(currentYearView, currentMonthView).toLocaleString('pt-BR', {
                month: 'long',
                year: 'numeric',
              })}
            </span>
            <button
              type="button"
              onClick={() => {
                if (currentMonthView === 11) {
                  setCurrentMonthView(0);
                  setCurrentYearView((prev) => prev + 1);
                } else {
                  setCurrentMonthView((prev) => prev + 1);
                }
              }}
              className="p-1 hover:bg-[#E5E1D8] rounded text-[#64748B] hover:text-[#182026] transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center text-[10px] font-bold text-[#64748B] mb-1">
            <span>D</span>
            <span>S</span>
            <span>T</span>
            <span>Q</span>
            <span>Q</span>
            <span>S</span>
            <span>S</span>
          </div>

          <div className="grid grid-cols-7 gap-1">
            {Array.from({ length: getFirstDayOfMonth(currentYearView, currentMonthView) }).map((_, i) => (
              <span key={`empty-${i}`} />
            ))}

            {Array.from({ length: getDaysInMonth(currentYearView, currentMonthView) }).map((_, i) => {
              const day = i + 1;
              const dayIso = `${currentYearView}-${String(currentMonthView + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
              const isSelected = dayIso === selectedDate;
              const isToday = dayIso === todayIso;

              return (
                <button
                  key={`day-${day}`}
                  type="button"
                  onClick={() => handleDaySelect(day)}
                  className={`w-7 h-7 text-xs rounded flex items-center justify-center transition-all cursor-pointer font-mono ${
                    isSelected
                      ? 'bg-[#7B2CBF] text-[#182026] font-bold shadow-sm shadow-purple-900'
                      : isToday
                        ? 'border border-[#7B2CBF] text-purple-400 font-bold'
                        : 'text-[#334155] hover:bg-[#E5E1D8] hover:text-[#182026]'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
