import * as React from "react";
import { createPortal } from "react-dom";

/**
 * A small card thumbnail that opens a larger view of the same card in place
 * (no page change). Tap or click the backdrop, the close button or press
 * Escape to close.
 */
export function CardZoom({
  thumb,
  full,
  alt,
  label,
  width = 60,
  height = 84,
}: {
  thumb: string;
  full: string;
  alt: string;
  /** Shown under the large card, e.g. "Rowlet 050/SM-P" */
  label: string;
  width?: number;
  height?: number;
}) {
  const [open, setOpen] = React.useState(false);
  const closeRef = React.useRef<HTMLButtonElement>(null);
  const openerRef = React.useRef<HTMLButtonElement>(null);
  const id = React.useId();

  React.useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    closeRef.current?.focus();
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
      openerRef.current?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={openerRef}
        type="button"
        className="card-zoom-btn"
        onClick={() => setOpen(true)}
        aria-label={`Enlarge ${label}`}
      >
        <img
          className="card-thumb"
          src={thumb}
          alt={alt}
          loading="lazy"
          decoding="async"
          width={width}
          height={height}
        />
      </button>
      {open &&
        createPortal(
          <div
            className="card-zoom"
            role="dialog"
            aria-modal="true"
            aria-labelledby={`${id}-t`}
            onClick={(e) => e.target === e.currentTarget && setOpen(false)}
          >
            <figure className="card-zoom-fig">
              <img src={full} alt={alt} decoding="async" />
              <figcaption id={`${id}-t`}>{label}</figcaption>
            </figure>
            <button
              ref={closeRef}
              type="button"
              className="card-zoom-close"
              onClick={() => setOpen(false)}
              aria-label="Close"
            >
              ×
            </button>
          </div>,
          document.body,
        )}
    </>
  );
}
