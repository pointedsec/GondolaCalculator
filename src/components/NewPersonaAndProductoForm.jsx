import { useEffect, useMemo, useState } from "react";
import { FiCheck, FiPlus, FiShoppingBag, FiTrash2, FiUser } from "react-icons/fi";
import generateRandomId from "../helpers/generateId";
import { calculateSubTotal } from "../helpers/calculateSubTotal";
import {
  formatCurrency,
  isValidAmount,
  parseAmount,
  parseQuantity,
} from "../helpers/orderCalculations";
import Modal from "./Modal";

function emptyProduct() {
  return {
    id: generateRandomId(),
    nombre: "",
    precio: "",
    cantidad: 1,
  };
}

function createDraft(persona) {
  if (persona) {
    return {
      ...persona,
      productos: persona.productos.map((product) => ({ ...product })),
    };
  }

  return {
    id: generateRandomId(),
    nombre: "",
    pago: "",
    productos: [emptyProduct()],
  };
}

export default function NewPersonaAndProductoForm({ isOpen, onClose, onSave, persona }) {
  const [draft, setDraft] = useState(() => createDraft(persona));
  const [error, setError] = useState("");
  const subtotal = useMemo(() => calculateSubTotal(draft.productos), [draft.productos]);
  const draftBalance = parseAmount(draft.pago) - subtotal;

  useEffect(() => {
    if (isOpen) {
      setDraft(createDraft(persona));
      setError("");
    }
  }, [isOpen, persona]);

  const updateProduct = (id, field, value) => {
    setError("");
    setDraft((current) => ({
      ...current,
      productos: current.productos.map((product) =>
        product.id === id ? { ...product, [field]: value } : product,
      ),
    }));
  };

  const addProduct = () => {
    setDraft((current) => ({ ...current, productos: [...current.productos, emptyProduct()] }));
  };

  const removeProduct = (id) => {
    setError("");
    setDraft((current) => ({
      ...current,
      productos: current.productos.filter((product) => product.id !== id),
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const name = draft.nombre.trim();

    if (!name) {
      setError("Escribe el nombre de la persona para continuar.");
      return;
    }

    const incompleteProduct = draft.productos.some((product) => {
      const hasContent = product.nombre.trim() || String(product.precio).trim();
      return hasContent && (!product.nombre.trim() || !isValidAmount(product.precio));
    });

    if (incompleteProduct) {
      setError("Revisa los productos: cada uno necesita un nombre y un precio válido.");
      return;
    }

    const invalidQuantity = draft.productos.some(
      (product) =>
        (product.nombre.trim() || String(product.precio).trim()) &&
        (!Number.isInteger(Number(product.cantidad)) || Number(product.cantidad) < 1),
    );

    if (invalidQuantity) {
      setError("La cantidad de cada producto debe ser un número entero mayor que cero.");
      return;
    }

    if (String(draft.pago).trim() && !isValidAmount(draft.pago)) {
      setError("El dinero aportado debe ser una cantidad válida y positiva.");
      return;
    }

    const products = draft.productos
      .filter((product) => product.nombre.trim() || String(product.precio).trim())
      .map((product) => ({
        ...product,
        nombre: product.nombre.trim(),
        precio: String(product.precio).trim(),
        cantidad: parseQuantity(product.cantidad),
      }));

    onSave({
      ...draft,
      nombre: name,
      pago: String(draft.pago).trim(),
      productos: products,
    });
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={persona ? "Editar persona y pedido" : "Añadir una persona"}
      description="Los importes se actualizan mientras escribes. Sin botones de calcular."
      size="lg"
      closeOnOverlay={false}
    >
      <form onSubmit={handleSubmit} className="flex min-h-0 flex-1 flex-col">
        <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6 sm:px-7">
          {error && (
            <div className="mb-5 rounded-xl border border-red-100 bg-red-50 px-4 py-3 text-sm font-medium text-red-700 dark:border-red-500/20 dark:bg-red-500/10 dark:text-red-300" role="alert">
              {error}
            </div>
          )}

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="persona-nombre" className="input-label">Nombre de la persona</label>
              <div className="relative">
                <FiUser className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-stone-400" size={16} />
                <input
                  id="persona-nombre"
                  type="text"
                  className="input-control pl-10"
                  value={draft.nombre}
                  onChange={(event) => {
                    setError("");
                    setDraft((current) => ({ ...current, nombre: event.target.value }));
                  }}
                  placeholder="Por ejemplo, Andrea"
                  autoComplete="off"
                  autoFocus
                  maxLength={50}
                />
              </div>
            </div>
            <div>
              <label htmlFor="persona-pago" className="input-label">Dinero que aporta <span className="font-normal normal-case tracking-normal">(opcional)</span></label>
              <div className="relative">
                <input
                  id="persona-pago"
                  type="text"
                  inputMode="decimal"
                  className="input-control pr-9"
                  value={draft.pago}
                  onChange={(event) => {
                    setError("");
                    setDraft((current) => ({ ...current, pago: event.target.value }));
                  }}
                  placeholder="0,00"
                />
                <span className="pointer-events-none absolute right-3.5 top-1/2 -translate-y-1/2 text-sm font-bold text-stone-400">€</span>
              </div>
            </div>
          </div>

          <div className="my-6 h-px bg-stone-100 dark:bg-white/[0.07]" />

          <div className="mb-4 flex items-end justify-between gap-4">
            <div>
              <h3 className="font-display text-base font-extrabold text-stone-800 dark:text-white">Productos</h3>
              <p className="mt-1 text-xs leading-5 text-stone-400 dark:text-stone-500">
                Puedes dejarla sin productos si solo participa en el reparto.
              </p>
            </div>
            <span className="shrink-0 text-sm font-bold tabular-nums text-brand-700 dark:text-brand-400">{formatCurrency(subtotal)}</span>
          </div>

          <div className="space-y-3">
            {draft.productos.length === 0 && (
              <div className="flex items-center justify-center gap-2 rounded-2xl border border-dashed border-stone-200 px-4 py-7 text-sm text-stone-400 dark:border-white/10 dark:text-stone-500">
                <FiShoppingBag size={18} /> Sin productos individuales
              </div>
            )}
            {draft.productos.map((product, index) => {
              const lineTotal = parseAmount(product.precio) * parseQuantity(product.cantidad);
              return (
                <section key={product.id} className="rounded-2xl border border-stone-200/80 bg-stone-50/60 p-4 dark:border-white/10 dark:bg-white/[0.025]">
                  <div className="mb-3 flex items-center justify-between gap-3">
                    <span className="text-[11px] font-bold uppercase tracking-[0.12em] text-stone-400 dark:text-stone-500">Producto {index + 1}</span>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold tabular-nums text-stone-500 dark:text-stone-400">{formatCurrency(lineTotal)}</span>
                      <button
                        type="button"
                        onClick={() => removeProduct(product.id)}
                        className="flex h-7 w-7 items-center justify-center rounded-lg text-stone-400 transition hover:bg-red-50 hover:text-red-600 dark:hover:bg-red-500/10 dark:hover:text-red-400"
                        aria-label={`Eliminar producto ${index + 1}`}
                      >
                        <FiTrash2 size={14} />
                      </button>
                    </div>
                  </div>
                  <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_125px_82px]">
                    <div>
                      <label htmlFor={`nombre-${product.id}`} className="sr-only">Nombre del producto</label>
                      <input
                        id={`nombre-${product.id}`}
                        type="text"
                        className="input-control bg-white py-2.5 dark:bg-white/[0.04]"
                        value={product.nombre}
                        onChange={(event) => updateProduct(product.id, "nombre", event.target.value)}
                        placeholder="Nombre del producto"
                        maxLength={80}
                      />
                    </div>
                    <div className="relative">
                      <label htmlFor={`precio-${product.id}`} className="sr-only">Precio unitario</label>
                      <input
                        id={`precio-${product.id}`}
                        type="text"
                        inputMode="decimal"
                        className="input-control bg-white py-2.5 pr-8 tabular-nums dark:bg-white/[0.04]"
                        value={product.precio}
                        onChange={(event) => updateProduct(product.id, "precio", event.target.value)}
                        placeholder="Precio"
                      />
                      <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-xs font-bold text-stone-400">€</span>
                    </div>
                    <div>
                      <label htmlFor={`cantidad-${product.id}`} className="sr-only">Cantidad</label>
                      <input
                        id={`cantidad-${product.id}`}
                        type="number"
                        min="1"
                        step="1"
                        inputMode="numeric"
                        className="input-control bg-white px-2 py-2.5 text-center tabular-nums dark:bg-white/[0.04]"
                        value={product.cantidad}
                        onChange={(event) => updateProduct(product.id, "cantidad", event.target.value)}
                        aria-label={`Cantidad del producto ${index + 1}`}
                      />
                    </div>
                  </div>
                </section>
              );
            })}
          </div>

          <button
            type="button"
            onClick={addProduct}
            className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-brand-300 bg-brand-50/50 px-4 py-3 text-sm font-bold text-brand-700 transition hover:border-brand-400 hover:bg-brand-50 dark:border-brand-500/30 dark:bg-brand-500/[0.06] dark:text-brand-400 dark:hover:bg-brand-500/10"
          >
            <FiPlus size={16} /> Añadir otro producto
          </button>
        </div>

        <footer className="flex flex-col gap-4 border-t border-stone-100 bg-stone-50/70 px-6 py-5 dark:border-white/10 dark:bg-white/[0.02] sm:flex-row sm:items-center sm:justify-between sm:px-7">
          <div className="flex items-center justify-between gap-4 sm:block">
            <p className="text-xs text-stone-400 dark:text-stone-500">Balance sin gastos compartidos</p>
            <p className={`mt-0.5 text-sm font-bold tabular-nums ${draftBalance < 0 ? "text-red-600 dark:text-red-400" : "text-brand-700 dark:text-brand-400"}`}>
              {draftBalance < 0 ? "Debe " : draftBalance > 0 ? "Cambio " : "Saldo exacto "}
              {draftBalance !== 0 && formatCurrency(Math.abs(draftBalance))}
            </p>
          </div>
          <div className="flex gap-3">
            <button type="button" className="btn-secondary flex-1 sm:flex-none" onClick={onClose}>Cancelar</button>
            <button type="submit" className="btn-primary flex-1 sm:flex-none">
              <FiCheck size={17} /> {persona ? "Guardar cambios" : "Añadir persona"}
            </button>
          </div>
        </footer>
      </form>
    </Modal>
  );
}
