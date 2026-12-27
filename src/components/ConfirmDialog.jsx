import { FiAlertTriangle } from "react-icons/fi";
import Modal from "./Modal";

export default function ConfirmDialog({
  isOpen,
  title,
  description,
  confirmLabel = "Eliminar",
  onConfirm,
  onClose,
}) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title} size="sm">
      <div className="overflow-y-auto p-6 sm:p-7">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400">
          <FiAlertTriangle size={23} />
        </div>
        <p className="text-sm leading-6 text-stone-600 dark:text-stone-300">{description}</p>
      </div>
      <footer className="flex flex-col-reverse gap-3 border-t border-stone-100 bg-stone-50/70 px-6 py-5 dark:border-white/10 dark:bg-white/[0.02] sm:flex-row sm:justify-end sm:px-7">
        <button type="button" className="btn-secondary" onClick={onClose}>
          Cancelar
        </button>
        <button type="button" className="btn-danger" onClick={onConfirm}>
          {confirmLabel}
        </button>
      </footer>
    </Modal>
  );
}
