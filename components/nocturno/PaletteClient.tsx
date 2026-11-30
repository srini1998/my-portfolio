"use client";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

// The platform never changes during a visit, so there is nothing to subscribe to.
const noSubscribe = () => () => {};

export type PaletteItem = {
  id: string;
  group: string;
  label: string;
  hint: string;
  keywords: string;
  href: string;
};

/**
 * Native <dialog> + combobox pattern. Without JS the trigger is a plain link
 * to the project folders; with JS it opens the palette. The modal dialog
 * traps focus and the browser restores focus to the trigger on close.
 */
export function PaletteClient({
  items,
  fallbackHref,
}: {
  items: PaletteItem[];
  fallbackHref: string;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const listId = useId();
  // "⌘K" on Apple devices, "Ctrl K" elsewhere. The server has no platform,
  // so it renders the neutral "Ctrl K"; the client snapshot corrects it.
  const shortcut = useSyncExternalStore(
    noSubscribe,
    () =>
      /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent)
        ? "⌘K"
        : "Ctrl K",
    () => "Ctrl K",
  );

  const results = useMemo(() => {
    const terms = query.toLowerCase().split(/\s+/).filter(Boolean);
    if (!terms.length) return items;
    return items.filter((item) =>
      terms.every(
        (t) =>
          item.label.toLowerCase().includes(t) || item.keywords.includes(t),
      ),
    );
  }, [items, query]);

  const open = useCallback(() => {
    setQuery("");
    setActive(0);
    dialog.current?.showModal();
    requestAnimationFrame(() => input.current?.focus());
  }, []);

  // ⌘K / Ctrl+K anywhere on the page.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        if (dialog.current?.open) dialog.current.close();
        else open();
      }
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const go = (item: PaletteItem | undefined) => {
    if (!item) return;
    dialog.current?.close();
    location.assign(item.href);
  };

  const onInputKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => Math.min(results.length - 1, i + 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => Math.max(0, i - 1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      go(results[active]);
    }
  };

  // Keep the active option scrolled into view.
  useEffect(() => {
    const el = document.getElementById(`${listId}-${results[active]?.id}`);
    el?.scrollIntoView({ block: "nearest" });
  }, [active, results, listId]);

  return (
    <>
      <a
        className="nx-search-trigger"
        href={fallbackHref}
        onClick={(e) => {
          e.preventDefault();
          open();
        }}
        aria-haspopup="dialog"
        aria-label="Search projects (Ctrl or Command + K)"
      >
        Search <kbd>{shortcut}</kbd>
      </a>
      <dialog
        ref={dialog}
        className="nx-palette"
        aria-label="Search projects and links"
        onClick={(e) => {
          // Click on the backdrop closes the palette.
          if (e.target === dialog.current) dialog.current.close();
        }}
      >
        <div className="nx-palette-box">
          <input
            ref={input}
            className="nx-palette-input"
            type="search"
            placeholder="Search projects, tech, links…"
            aria-label="Search projects, tech and links"
            role="combobox"
            aria-expanded="true"
            aria-controls={listId}
            aria-autocomplete="list"
            aria-activedescendant={
              results[active] ? `${listId}-${results[active].id}` : undefined
            }
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKey}
          />
          <div className="nx-palette-list" id={listId} role="listbox">
            {results.length === 0 && (
              <p className="nx-palette-empty" role="status">
                No matches. Try a technology like “Redis” or “RAG”.
              </p>
            )}
            {results.map((item, i) => {
              const header =
                i === 0 || results[i - 1].group !== item.group
                  ? item.group
                  : null;
              return (
                <div key={item.id}>
                  {header && (
                    <p className="nx-palette-group" aria-hidden="true">
                      {header}
                    </p>
                  )}
                  <a
                    id={`${listId}-${item.id}`}
                    role="option"
                    aria-selected={i === active}
                    href={item.href}
                    className="nx-palette-item"
                    tabIndex={-1}
                    onMouseMove={() => setActive(i)}
                    onClick={(e) => {
                      e.preventDefault();
                      go(item);
                    }}
                  >
                    <span>{item.label}</span>
                    <small>{item.hint}</small>
                  </a>
                </div>
              );
            })}
          </div>
          <p className="nx-palette-foot" aria-hidden="true">
            ↑↓ to move · Enter to open · Esc to close
          </p>
        </div>
      </dialog>
    </>
  );
}
