"use client";

import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent as ReactKeyboardEvent,
} from "react";
import { createPortal } from "react-dom";

export type DropdownOption<T extends string = string> = {
  value: T;
  label: string;
  /** Optional second line, e.g. an email under a name. */
  description?: string;
  disabled?: boolean;
};

type DropdownProps<T extends string> = {
  value: T;
  onChange: (value: T) => void;
  options: DropdownOption<T>[];
  /** Shown when `value` matches no option. */
  placeholder?: string;
  /** Shown inside the panel when there are no options. */
  emptyMessage?: string;
  disabled?: boolean;
  /** Adds a filter box at the top of the panel; use for long lists. */
  searchable?: boolean;
  searchPlaceholder?: string;
  id?: string;
  "aria-label"?: string;
  "aria-labelledby"?: string;
  className?: string;
};

const PANEL_MAX_HEIGHT = 288;
const PANEL_GAP = 6;
const VIEWPORT_MARGIN = 8;

type PanelPosition = {
  left: number;
  width: number;
  maxHeight: number;
  top?: number;
  bottom?: number;
  placement: "bottom" | "top";
};

function filterOptions<T extends string>(options: DropdownOption<T>[], query: string) {
  const q = query.trim().toLowerCase();
  if (!q) return options;
  return options.filter(
    (option) =>
      option.label.toLowerCase().includes(q) ||
      Boolean(option.description?.toLowerCase().includes(q)),
  );
}

function firstEnabledIndex<T extends string>(options: DropdownOption<T>[]) {
  return options.findIndex((option) => !option.disabled);
}

function ChevronIcon({ open }: { open: boolean }) {
  return (
    <svg
      viewBox="0 0 20 20"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.75"
      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform duration-200 ${open ? "rotate-180" : ""}`}
      aria-hidden
    >
      <path d="m5 7.5 5 5 5-5" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="none" stroke="currentColor" strokeWidth="2" className="h-4 w-4 shrink-0" aria-hidden>
      <path d="m4.5 10.5 3.5 3.5 7.5-8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

/**
 * App-wide replacement for the native <select>: same controlled
 * value/onChange contract, styled to the SisterLearn brand, with
 * keyboard support, type-ahead and an optional search box.
 */
export function Dropdown<T extends string>({
  value,
  onChange,
  options,
  placeholder = "Select…",
  emptyMessage = "No options",
  disabled = false,
  searchable = false,
  searchPlaceholder = "Search…",
  id,
  className = "",
  ...aria
}: DropdownProps<T>) {
  const autoId = useId();
  const triggerId = id ?? `dropdown-${autoId}`;
  const listboxId = `${triggerId}-listbox`;

  const triggerRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeahead = useRef({ text: "", timer: 0 });

  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [activeIndex, setActiveIndex] = useState(-1);
  const [position, setPosition] = useState<PanelPosition | null>(null);

  const selected = options.find((option) => option.value === value);

  const visibleOptions = useMemo(
    () => (searchable ? filterOptions(options, query) : options),
    [options, query, searchable],
  );

  const firstEnabled = useCallback(
    (from: number, step: 1 | -1) => {
      for (let i = from; i >= 0 && i < visibleOptions.length; i += step) {
        if (!visibleOptions[i].disabled) return i;
      }
      return -1;
    },
    [visibleOptions],
  );

  const updatePosition = useCallback(() => {
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const viewportHeight = window.innerHeight;
    const spaceBelow = viewportHeight - rect.bottom - PANEL_GAP - VIEWPORT_MARGIN;
    const spaceAbove = rect.top - PANEL_GAP - VIEWPORT_MARGIN;
    const placement = spaceBelow >= Math.min(PANEL_MAX_HEIGHT, 200) || spaceBelow >= spaceAbove ? "bottom" : "top";
    const available = placement === "bottom" ? spaceBelow : spaceAbove;
    const width = Math.max(rect.width, 180);
    const left = Math.min(Math.max(VIEWPORT_MARGIN, rect.left), window.innerWidth - width - VIEWPORT_MARGIN);

    setPosition({
      left,
      width,
      maxHeight: Math.max(120, Math.min(PANEL_MAX_HEIGHT, available)),
      placement,
      ...(placement === "bottom"
        ? { top: rect.bottom + PANEL_GAP }
        : { bottom: viewportHeight - rect.top + PANEL_GAP }),
    });
  }, []);

  const openPanel = useCallback(
    (focus: "selected" | "first" | "last" = "selected") => {
      if (disabled) return;
      setQuery("");
      const selectedIndex = options.findIndex((option) => option.value === value && !option.disabled);
      let start = -1;
      for (let i = 0; i < options.length && start < 0; i++) if (!options[i].disabled) start = i;
      let end = -1;
      for (let i = options.length - 1; i >= 0 && end < 0; i--) if (!options[i].disabled) end = i;
      setActiveIndex(
        focus === "last" ? end : focus === "first" ? start : selectedIndex >= 0 ? selectedIndex : start,
      );
      updatePosition();
      setOpen(true);
    },
    [disabled, options, updatePosition, value],
  );

  const closePanel = useCallback((restoreFocus = true) => {
    setOpen(false);
    setQuery("");
    if (restoreFocus) triggerRef.current?.focus();
  }, []);

  const choose = useCallback(
    (option: DropdownOption<T> | undefined) => {
      if (!option || option.disabled) return;
      if (option.value !== value) onChange(option.value);
      closePanel();
    },
    [closePanel, onChange, value],
  );

  // Keep the panel attached to the trigger while the page scrolls or resizes.
  useLayoutEffect(() => {
    if (!open) return;
    updatePosition();
    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);
    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open, updatePosition]);

  // Close on outside press.
  useEffect(() => {
    if (!open) return;
    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (triggerRef.current?.contains(target) || panelRef.current?.contains(target)) return;
      closePanel(false);
    };
    document.addEventListener("pointerdown", handlePointerDown);
    return () => document.removeEventListener("pointerdown", handlePointerDown);
  }, [closePanel, open]);

  // Focus the search box when the panel opens.
  useEffect(() => {
    if (open && searchable) searchRef.current?.focus();
  }, [open, searchable]);

  // Keep the active option visible.
  useEffect(() => {
    if (!open || activeIndex < 0) return;
    const node = listRef.current?.querySelector<HTMLElement>(`[data-index="${activeIndex}"]`);
    node?.scrollIntoView({ block: "nearest" });
  }, [activeIndex, open]);

  const runTypeahead = (key: string) => {
    const state = typeahead.current;
    window.clearTimeout(state.timer);
    state.text += key.toLowerCase();
    state.timer = window.setTimeout(() => {
      state.text = "";
    }, 600);
    const start = open ? activeIndex + 1 : options.findIndex((option) => option.value === value) + 1;
    const list = open ? visibleOptions : options;
    for (let offset = 0; offset < list.length; offset++) {
      const index = (start + offset) % list.length;
      const option = list[index];
      if (!option.disabled && option.label.toLowerCase().startsWith(state.text)) {
        if (open) setActiveIndex(index);
        else if (option.value !== value) onChange(option.value);
        return;
      }
    }
  };

  const handleKeyDown = (event: ReactKeyboardEvent) => {
    if (disabled) return;

    if (!open) {
      if (["ArrowDown", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openPanel("selected");
      } else if (event.key === "ArrowUp") {
        event.preventDefault();
        openPanel("last");
      } else if (event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
        runTypeahead(event.key);
      }
      return;
    }

    switch (event.key) {
      case "ArrowDown": {
        event.preventDefault();
        const next = firstEnabled(activeIndex + 1, 1);
        if (next >= 0) setActiveIndex(next);
        break;
      }
      case "ArrowUp": {
        event.preventDefault();
        const prev = firstEnabled(activeIndex - 1, -1);
        if (prev >= 0) setActiveIndex(prev);
        break;
      }
      case "Home":
        event.preventDefault();
        setActiveIndex(firstEnabled(0, 1));
        break;
      case "End":
        event.preventDefault();
        setActiveIndex(firstEnabled(visibleOptions.length - 1, -1));
        break;
      case "Enter":
        event.preventDefault();
        choose(visibleOptions[activeIndex]);
        break;
      case " ":
        if (!searchable) {
          event.preventDefault();
          choose(visibleOptions[activeIndex]);
        }
        break;
      case "Escape":
        event.preventDefault();
        closePanel();
        break;
      case "Tab":
        closePanel(false);
        break;
      default:
        if (!searchable && event.key.length === 1 && !event.metaKey && !event.ctrlKey && !event.altKey) {
          runTypeahead(event.key);
        }
    }
  };

  const activeOptionId = open && activeIndex >= 0 ? `${listboxId}-option-${activeIndex}` : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        id={triggerId}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listboxId : undefined}
        aria-activedescendant={searchable ? undefined : activeOptionId}
        aria-label={aria["aria-label"]}
        aria-labelledby={aria["aria-labelledby"]}
        disabled={disabled}
        onClick={() => (open ? closePanel() : openPanel("selected"))}
        onKeyDown={handleKeyDown}
        className={`flex w-full min-w-0 items-center justify-between gap-2 rounded-xl border bg-white px-3 py-2.5 text-left text-sm outline-none transition ${
          open
            ? "border-brand-500 ring-2 ring-brand-500/20"
            : "border-slate-200 hover:border-slate-300 focus-visible:border-brand-500 focus-visible:ring-2 focus-visible:ring-brand-500/20"
        } disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-400 ${className}`.trim()}
      >
        <span className={`min-w-0 truncate ${selected ? "text-slate-900" : "text-slate-400"}`}>
          {selected?.label ?? placeholder}
        </span>
        <ChevronIcon open={open} />
      </button>

      {open && position
        ? createPortal(
            <div
              ref={panelRef}
              style={{
                position: "fixed",
                left: position.left,
                width: position.width,
                top: position.top,
                bottom: position.bottom,
                maxHeight: position.maxHeight,
              }}
              className={`dropdown-panel-enter z-[200] flex flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-[0_12px_32px_-8px_rgba(42,13,74,0.25)] ring-1 ring-black/5 ${
                position.placement === "top" ? "origin-bottom" : "origin-top"
              }`}
            >
              {searchable ? (
                <div className="border-b border-slate-100 p-2">
                  <input
                    ref={searchRef}
                    type="text"
                    value={query}
                    onChange={(event) => {
                      const nextQuery = event.target.value;
                      setQuery(nextQuery);
                      // Highlight the first match of the new filter.
                      setActiveIndex(firstEnabledIndex(filterOptions(options, nextQuery)));
                    }}
                    onKeyDown={handleKeyDown}
                    placeholder={searchPlaceholder}
                    aria-label={searchPlaceholder}
                    aria-controls={listboxId}
                    aria-activedescendant={activeOptionId}
                    className="w-full rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-sm text-slate-900 outline-none focus:border-brand-400 focus:bg-white"
                  />
                </div>
              ) : null}

              <ul
                ref={listRef}
                id={listboxId}
                role="listbox"
                aria-labelledby={triggerId}
                className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1"
              >
                {visibleOptions.length === 0 ? (
                  <li className="px-3 py-2.5 text-sm text-slate-400">{emptyMessage}</li>
                ) : (
                  visibleOptions.map((option, index) => {
                    const isSelected = option.value === value;
                    const isActive = index === activeIndex;
                    return (
                      <li
                        key={option.value}
                        id={`${listboxId}-option-${index}`}
                        data-index={index}
                        role="option"
                        aria-selected={isSelected}
                        aria-disabled={option.disabled || undefined}
                        onPointerMove={() => !option.disabled && setActiveIndex(index)}
                        onClick={() => choose(option)}
                        className={`flex cursor-pointer items-center gap-2 rounded-lg px-2.5 py-2 text-sm transition-colors ${
                          option.disabled
                            ? "cursor-not-allowed text-slate-300"
                            : isActive
                              ? "bg-brand-50 text-brand-900"
                              : "text-slate-700"
                        } ${isSelected ? "font-semibold text-brand-700" : ""}`}
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block truncate">{option.label}</span>
                          {option.description ? (
                            <span className="block truncate text-xs font-normal text-slate-400">
                              {option.description}
                            </span>
                          ) : null}
                        </span>
                        <span className={`text-brand-600 ${isSelected ? "" : "invisible"}`}>
                          <CheckIcon />
                        </span>
                      </li>
                    );
                  })
                )}
              </ul>
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
