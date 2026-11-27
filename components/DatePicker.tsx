"use client";
// sacrament-meetings/components/DatePicker.tsx

import { useEffect, useRef, useState } from "react";

interface DatePickerProps {
  id: string;
  name: string;
  value: string;
  onChange: (value: string) => void;
  invalid?: boolean;
  describedBy?: string;
  className?: string;
}

const weekDays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function fromIsoDate(value: string): Date | null {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);

  if (!match) {
    return null;
  }

  return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
}

function formatLongDate(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function formatMonth(date: Date): string {
  return new Intl.DateTimeFormat("en-US", {
    month: "long",
    year: "numeric",
  }).format(date);
}

// 6 weeks x 7 days, starting on the Sunday before the 1st of the month.
function getCalendarDays(month: Date): Date[] {
  const firstDay = new Date(month.getFullYear(), month.getMonth(), 1);
  const start = new Date(firstDay);
  start.setDate(firstDay.getDate() - firstDay.getDay());

  return Array.from({ length: 42 }, (_, index) => {
    const day = new Date(start);
    day.setDate(start.getDate() + index);
    return day;
  });
}

export default function DatePicker({
  id,
  name,
  value,
  onChange,
  invalid = false,
  describedBy,
  className = "",
}: DatePickerProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [visibleMonth, setVisibleMonth] = useState<Date | null>(null);
  const [todayIso, setTodayIso] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);
  const selectedDate = fromIsoDate(value);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    function handlePointerDown(event: PointerEvent) {
      if (!containerRef.current?.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  function toggleCalendar() {
    if (isOpen) {
      setIsOpen(false);
      return;
    }

    const today = new Date();
    const base = fromIsoDate(value) ?? today;

    setTodayIso(toIsoDate(today));
    setVisibleMonth(new Date(base.getFullYear(), base.getMonth(), 1));
    setIsOpen(true);
  }

  function changeMonth(offset: number) {
    setVisibleMonth((current) =>
      current
        ? new Date(current.getFullYear(), current.getMonth() + offset, 1)
        : current,
    );
  }

  function selectDay(day: Date) {
    onChange(toIsoDate(day));
    setIsOpen(false);
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        id={id}
        type="button"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-describedby={describedBy}
        onClick={toggleCalendar}
        className={`flex w-full items-center justify-between text-left ${className} ${
          invalid ? "ring-1 ring-red-700" : ""
        }`}
      >
        <span>{selectedDate ? formatLongDate(selectedDate) : "Select a date"}</span>
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-5 w-5 text-slate-500"
          fill="none"
          stroke="currentColor"
          strokeWidth={1.8}
        >
          <rect x="3" y="4.5" width="18" height="16" rx="2" />
          <path d="M3 9.5h18M8 3v3M16 3v3" strokeLinecap="round" />
        </svg>
      </button>

      <input type="hidden" name={name} value={value} />

      {isOpen && visibleMonth && (
        <div
          role="dialog"
          aria-label="Choose a date"
          className="absolute left-0 right-0 top-full z-20 mt-2 rounded-md border border-slate-200 bg-white p-4 shadow-lg"
        >
          <div className="flex items-center justify-between">
            <button
              type="button"
              onClick={() => changeMonth(-1)}
              aria-label="Previous month"
              className="flex h-9 w-9 items-center justify-center rounded-md text-xl text-slate-700 hover:bg-slate-100"
            >
              ‹
            </button>

            <p className="text-base font-semibold text-slate-900">
              {formatMonth(visibleMonth)}
            </p>

            <button
              type="button"
              onClick={() => changeMonth(1)}
              aria-label="Next month"
              className="flex h-9 w-9 items-center justify-center rounded-md text-xl text-slate-700 hover:bg-slate-100"
            >
              ›
            </button>
          </div>

          <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-semibold uppercase tracking-wide text-slate-500">
            {weekDays.map((day) => (
              <span key={day} className={day === "Sun" ? "text-[#006184]" : undefined}>
                {day}
              </span>
            ))}
          </div>

          <div className="mt-2 grid grid-cols-7 gap-1">
            {getCalendarDays(visibleMonth).map((day) => {
              const iso = toIsoDate(day);
              const isSelected = iso === value;
              const isToday = iso === todayIso;
              const isInMonth = day.getMonth() === visibleMonth.getMonth();
              const isSunday = day.getDay() === 0;

              let dayClassName = "text-slate-700 hover:bg-[#006184]/10";

              if (isSelected) {
                dayClassName = "bg-[#006184] font-semibold text-white";
              } else if (!isInMonth) {
                dayClassName = "text-slate-300 hover:bg-slate-50";
              } else if (isSunday) {
                dayClassName = "font-semibold text-[#006184] hover:bg-[#006184]/10";
              }

              return (
                <button
                  key={iso}
                  type="button"
                  onClick={() => selectDay(day)}
                  aria-pressed={isSelected}
                  aria-label={formatLongDate(day)}
                  className={`h-10 rounded-md text-sm transition-colors sm:h-11 ${dayClassName} ${
                    isToday && !isSelected ? "ring-1 ring-[#006184]" : ""
                  }`}
                >
                  {day.getDate()}
                </button>
              );
            })}
          </div>

          <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-sm">
            <p className="text-slate-500">Sundays are highlighted.</p>
            <button
              type="button"
              onClick={() => selectDay(new Date())}
              className="rounded-md px-3 py-1.5 font-semibold text-[#006184] hover:bg-[#006184]/10"
            >
              Today
            </button>
          </div>
        </div>
      )}
    </div>
  );
}