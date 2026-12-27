import { useEffect, useId, useRef } from "react";
import { createPortal } from "react-dom";
import { FiX } from "react-icons/fi";

export default function Modal({
  isOpen,
  onClose,
  title,
  description,
  children,
  size = "md",
  closeOnOverlay = true,
}) {
  const titleId = useId();
  const panelRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    panelRef.current?.focus();

    const handleKeyDown = (event) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const sizes = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#08130f]/70 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onMouseDown={(event) => {
        if (closeOnOverlay && event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={panelRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        className={`modal-panel flex max-h-[94dvh] w-full ${sizes[size]} flex-col overflow-hidden rounded-t-[28px] border border-white/10 bg-white shadow-2xl outline-none dark:bg-[#14201b] sm:rounded-[28px]`}
      >
        <header className="flex items-start justify-between gap-4 border-b border-stone-100 px-6 py-5 dark:border-white/10 sm:px-7">
          <div>
            <h2 id={titleId} className="font-display text-xl font-extrabold tracking-tight text-stone-900 dark:text-white">
              {title}
            </h2>
            {description && (
              <p className="mt-1 text-sm leading-6 text-stone-500 dark:text-stone-400">
                {description}
              </p>
            )}
          </div>
          <button type="button" className="icon-button shrink-0" onClick={onClose} aria-label="Cerrar ventana">
            <FiX size={20} />
          </button>
        </header>
        {children}
      </section>
    </div>,
    document.body,
  );
}
