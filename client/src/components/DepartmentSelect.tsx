import { useEffect, useRef, useState } from "react";

export function DepartmentSelect({
  value,
  departments,
  onChange,
}: {
  value: string;
  departments: string[];
  onChange: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    function handlePointerDown(event: PointerEvent) {
      if (rootRef.current && !rootRef.current.contains(event.target as Node))
        setOpen(false);
    }
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);
  const label = value || "Все отделы";
  return (
    <div className={`department-select${open ? " is-open" : ""}`} ref={rootRef}>
      <button
        type="button"
        className="select-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <span>{label}</span>
        <svg viewBox="0 0 16 16" aria-hidden="true">
          <path d="m4 6 4 4 4-4" />
        </svg>
      </button>
      {open && (
        <div
          className="select-menu"
          role="listbox"
          aria-label="Отдел"
          aria-activedescendant={value || "all-departments"}
        >
          <button
            type="button"
            id="all-departments"
            role="option"
            aria-selected={!value}
            className={!value ? "is-selected" : ""}
            onClick={() => {
              onChange("");
              setOpen(false);
            }}
          >
            Все отделы
          </button>
          {departments.map((item) => (
            <button
              type="button"
              id={`department-${item}`}
              role="option"
              aria-selected={value === item}
              className={value === item ? "is-selected" : ""}
              key={item}
              onClick={() => {
                onChange(item);
                setOpen(false);
              }}
            >
              {item}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
