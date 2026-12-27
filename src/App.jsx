import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ToastContainer, toast } from "react-toastify";
import {
  FiArrowRight,
  FiCheckCircle,
  FiCreditCard,
  FiPackage,
  FiPlus,
  FiRotateCcw,
  FiShoppingBag,
  FiUsers,
} from "react-icons/fi";
import BarraNavegacion from "./components/BarraNavegacion";
import ConfirmDialog from "./components/ConfirmDialog";
import NewPersonaAndProductoForm from "./components/NewPersonaAndProductoForm";
import ResumenPedido from "./components/ResumenPedido";
import TablaPedidos from "./components/TablaPedidos";
import { messageCreator } from "./helpers/messageCreator";
import {
  calculateOrder,
  formatCurrency,
  parseAmount,
  parseQuantity,
} from "./helpers/orderCalculations";
import {
  createEmptyOrder,
  loadOrder,
  ORDER_STORAGE_KEY,
} from "./helpers/orderStorage";

const THEME_STORAGE_KEY = "gondola-theme";

function getInitialTheme() {
  try {
    const savedTheme = window.localStorage.getItem(THEME_STORAGE_KEY);
    if (savedTheme) return savedTheme === "dark";
  } catch {
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  }
  return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

function StatCard({ icon: Icon, label, value, detail, tone = "green" }) {
  const tones = {
    green: "bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-400",
    amber: "bg-amber-50 text-amber-700 dark:bg-amber-500/10 dark:text-amber-400",
    red: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    stone: "bg-stone-100 text-stone-600 dark:bg-white/[0.06] dark:text-stone-300",
  };

  return (
    <div className="surface-card flex items-center gap-4 p-4 sm:p-5">
      <span className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl sm:h-12 sm:w-12 ${tones[tone]}`}>
        <Icon size={20} />
      </span>
      <div className="min-w-0">
        <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-stone-400 dark:text-stone-500">{label}</p>
        <p className="mt-1 truncate font-display text-xl font-extrabold tracking-tight tabular-nums text-stone-800 dark:text-white sm:text-2xl">{value}</p>
        <p className="mt-0.5 hidden truncate text-[11px] text-stone-400 dark:text-stone-500 sm:block">{detail}</p>
      </div>
    </div>
  );
}

function fallbackCopy(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.position = "fixed";
  textArea.style.opacity = "0";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  let successful = false;
  try {
    successful = document.execCommand("copy");
  } finally {
    document.body.removeChild(textArea);
  }
  if (!successful) throw new Error("No se pudo copiar el resumen");
}

async function copyText(text) {
  if (navigator.clipboard && window.isSecureContext) {
    try {
      await navigator.clipboard.writeText(text);
      return;
    } catch {
      // Usamos el método compatible si el navegador bloquea Clipboard API.
    }
  }
  fallbackCopy(text);
}

export default function App() {
  const [order, setOrder] = useState(loadOrder);
  const [darkMode, setDarkMode] = useState(getInitialTheme);
  const [editor, setEditor] = useState({ isOpen: false, persona: null });
  const [confirmation, setConfirmation] = useState(null);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef(null);
  const totals = useMemo(() => calculateOrder(order), [order]);
  const hasPeople = order.personas.length > 0;
  const hasContent = hasPeople || order.envio || order.descuento || order.nota;
  const paymentProgress = totals.total > 0 ? Math.min((totals.aportado / totals.total) * 100, 100) : 0;
  const orderDate = new Intl.DateTimeFormat("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(order.fecha));

  useEffect(() => {
    try {
      window.localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(order));
    } catch {
      // La aplicación sigue funcionando aunque el navegador bloquee el almacenamiento.
    }
  }, [order]);

  useEffect(() => {
    document.documentElement.classList.toggle("dark", darkMode);
    try {
      window.localStorage.setItem(THEME_STORAGE_KEY, darkMode ? "dark" : "light");
    } catch {
      // La preferencia solo se mantiene durante la sesión si no hay almacenamiento.
    }
  }, [darkMode]);

  useEffect(() => () => window.clearTimeout(copyTimer.current), []);

  const closeEditor = useCallback(() => {
    setEditor({ isOpen: false, persona: null });
  }, []);

  const closeConfirmation = useCallback(() => {
    setConfirmation(null);
  }, []);

  const openNewPerson = () => setEditor({ isOpen: true, persona: null });

  const openEditPerson = (id) => {
    const person = order.personas.find((item) => item.id === id);
    if (person) setEditor({ isOpen: true, persona: person });
  };

  const savePerson = (person) => {
    const isEditing = order.personas.some((item) => item.id === person.id);
    setOrder((current) => ({
      ...current,
      personas: isEditing
        ? current.personas.map((item) => (item.id === person.id ? person : item))
        : [...current.personas, person],
    }));
    closeEditor();
    setCopied(false);
    toast.success(isEditing ? "Cambios guardados y cuenta actualizada" : `${person.nombre} ya está en la mesa`);
  };

  const updatePayment = (id, value) => {
    setOrder((current) => ({
      ...current,
      personas: current.personas.map((person) =>
        person.id === id ? { ...person, pago: value } : person,
      ),
    }));
  };

  const updateSetting = (field, value) => {
    setOrder((current) => ({ ...current, [field]: value }));
  };

  const requestDeletePerson = (id) => {
    const person = order.personas.find((item) => item.id === id);
    if (person) setConfirmation({ type: "person", id, name: person.nombre });
  };

  const handleConfirm = () => {
    if (confirmation?.type === "person") {
      setOrder((current) => ({
        ...current,
        personas: current.personas.filter((person) => person.id !== confirmation.id),
      }));
      toast.success(`${confirmation.name} se ha eliminado del pedido`);
    }

    if (confirmation?.type === "reset") {
      setOrder(createEmptyOrder());
      setCopied(false);
      toast.success("Pedido nuevo listo para empezar");
    }

    closeConfirmation();
  };

  const handleCopy = async () => {
    try {
      await copyText(messageCreator(order));
      setCopied(true);
      window.clearTimeout(copyTimer.current);
      copyTimer.current = window.setTimeout(() => setCopied(false), 3000);
      toast.success("Resumen copiado. ¡Ya puedes pegarlo en WhatsApp!");
    } catch {
      toast.error("No se pudo copiar. Revisa los permisos del navegador.");
    }
  };

  const handleExport = () => {
    const escapeCell = (value) => `"${String(value).replace(/"/g, '""')}"`;
    const amount = (value) => Number(value).toFixed(2).replace(".", ",");
    const headers = [
      "Persona",
      "Productos",
      "Subtotal productos (€)",
      "Envío asignado (€)",
      "Descuento asignado (€)",
      "Total a pagar (€)",
      "Aportado (€)",
      "Debe (€)",
      "Cambio (€)",
    ];
    const rows = totals.personas.map((person) => [
      person.nombre,
      person.productos
        .map(
          (product) =>
            `${parseQuantity(product.cantidad)}x ${product.nombre} (${amount(parseAmount(product.precio))} €/ud.)`,
        )
        .join(" | ") || "Sin productos individuales",
      amount(person.subtotal),
      amount(person.envio),
      amount(person.descuento),
      amount(person.total),
      amount(person.aportado),
      amount(person.debe),
      amount(person.cambio),
    ]);
    rows.push([]);
    rows.push([
      "TOTAL",
      order.modoReparto === "igualitario" ? "Reparto a partes iguales" : "Reparto por productos",
      amount(totals.subtotalProductos),
      amount(totals.envio),
      amount(totals.descuento),
      amount(totals.total),
      amount(totals.aportado),
      amount(totals.pendiente),
      amount(totals.cambio),
    ]);
    if (order.nota.trim()) rows.push(["Nota", order.nota.trim()]);

    const csv = [headers, ...rows].map((row) => row.map(escapeCell).join(";")).join("\r\n");
    const blob = new Blob(["\uFEFF", csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `pedido-gondola-${order.fecha.slice(0, 10)}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    toast.success("Cuenta exportada en formato CSV");
  };

  return (
    <div className="min-h-screen">
      <section className="relative overflow-hidden bg-ink text-white">
        <div className="hero-grid pointer-events-none absolute inset-0" />
        <div className="pointer-events-none absolute -right-28 top-12 h-[430px] w-[430px] rounded-full border border-brand-400/10" />
        <div className="pointer-events-none absolute -right-16 top-24 h-[310px] w-[310px] rounded-full border border-brand-400/10" />
        <div className="pointer-events-none absolute -left-40 bottom-0 h-96 w-96 rounded-full bg-brand-600/10 blur-[100px]" />

        <BarraNavegacion darkMode={darkMode} onToggleDarkMode={() => setDarkMode((current) => !current)} />

        <div className="relative z-10 mx-auto grid max-w-[1440px] items-center gap-12 px-5 pb-28 pt-10 sm:px-8 sm:pt-14 lg:grid-cols-[1.15fr_0.85fr] lg:px-12 lg:pb-32 lg:pt-16">
          <div className="max-w-2xl">
            <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-brand-400/20 bg-brand-400/[0.08] px-3.5 py-2 text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
              <span className="h-1.5 w-1.5 rounded-full bg-brand-400" />
              Pizza, amigos y cuentas claras
            </div>
            <h1 className="font-display text-[44px] font-extrabold leading-[1.03] tracking-[-0.045em] sm:text-6xl lg:text-[68px]">
              La cuenta,<br /><span className="text-brand-300">sin dramas.</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-white/60 sm:text-lg sm:leading-8">
              Apunta lo que pide cada uno y olvídate de la calculadora. Precios, cambios, gastos compartidos y totales, siempre al día.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <button
                type="button"
                onClick={openNewPerson}
                className="inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-xl bg-brand-400 px-6 py-3.5 text-sm font-extrabold text-brand-950 shadow-[0_12px_30px_-12px_rgba(60,201,133,0.6)] transition hover:-translate-y-0.5 hover:bg-brand-300 focus:outline-none focus:ring-4 focus:ring-brand-300/20"
              >
                <FiPlus size={18} /> Añadir una persona
              </button>
              <a
                href="#personas"
                className="inline-flex min-h-[3rem] items-center justify-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-6 py-3.5 text-sm font-bold text-white/80 transition hover:bg-white/[0.09] hover:text-white focus:outline-none focus:ring-4 focus:ring-white/10"
              >
                Gestionar pedido <FiArrowRight size={17} />
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-md lg:mx-0 lg:ml-auto">
            <div className="absolute -inset-5 rotate-3 rounded-[32px] border border-white/[0.06]" />
            <div className="relative overflow-hidden rounded-[28px] border border-white/10 bg-white/[0.075] p-6 shadow-2xl backdrop-blur-md sm:p-7">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-white/40">Pedido del grupo</p>
                  <p className="mt-1 text-sm font-semibold text-white/70">{orderDate}</p>
                </div>
                <span className="flex items-center gap-2 rounded-full bg-brand-400/10 px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-brand-300">
                  <span className="relative flex h-2 w-2">
                    <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-60" />
                    <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-400" />
                  </span>
                  En vivo
                </span>
              </div>

              <div className="my-7 border-y border-dashed border-white/15 py-6">
                <p className="text-xs font-medium text-white/45">Total del pedido</p>
                <p className="mt-2 font-display text-5xl font-extrabold tracking-[-0.05em] tabular-nums sm:text-[54px]">{formatCurrency(totals.total)}</p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="flex items-center gap-1.5 text-xs text-white/40"><FiUsers size={13} /> En la mesa</p>
                  <p className="mt-1.5 font-display text-lg font-bold">{order.personas.length} {order.personas.length === 1 ? "persona" : "personas"}</p>
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-xs text-white/40"><FiShoppingBag size={13} /> Productos</p>
                  <p className="mt-1.5 font-display text-lg font-bold">{totals.productCount} {totals.productCount === 1 ? "unidad" : "unidades"}</p>
                </div>
              </div>

              <div className="mt-7">
                <div className="mb-2 flex items-center justify-between gap-4 text-xs">
                  <span className="text-white/45">Dinero aportado</span>
                  <span className="font-bold tabular-nums text-white/80">{formatCurrency(totals.aportado)}</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-white/10">
                  <div className="h-full rounded-full bg-gradient-to-r from-brand-500 to-brand-300 transition-[width] duration-500" style={{ width: `${paymentProgress}%` }} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <main className="relative z-20 mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-12">
        <section className="-mt-14 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4" aria-label="Datos principales del pedido">
          <StatCard icon={FiCreditCard} label="Total" value={formatCurrency(totals.total)} detail="Con gastos y descuentos" />
          <StatCard icon={FiPackage} label="Productos" value={totals.productCount} detail={`${order.personas.length} ${order.personas.length === 1 ? "persona" : "personas"} en el pedido`} tone="stone" />
          <StatCard icon={FiCheckCircle} label="Aportado" value={formatCurrency(totals.aportado)} detail="Dinero entregado por el grupo" tone="amber" />
          <StatCard icon={FiUsers} label="Por cobrar" value={formatCurrency(totals.pendiente)} detail={totals.cambio > 0 ? `${formatCurrency(totals.cambio)} de cambio pendiente` : "Sin cambio pendiente"} tone={totals.pendiente > 0 ? "red" : "green"} />
        </section>

        <div className="mt-12 grid items-start gap-8 lg:grid-cols-[minmax(0,1fr)_360px] xl:gap-10">
          <section id="personas" className="scroll-mt-6">
            <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div>
                <p className="section-eyebrow">Tu pedido</p>
                <h2 className="mt-1 font-display text-2xl font-extrabold tracking-tight text-stone-900 dark:text-white sm:text-3xl">Personas y productos</h2>
                <p className="mt-2 text-sm leading-6 text-stone-500 dark:text-stone-400">Edita cualquier importe y mira cómo cambia su cuenta.</p>
              </div>
              <div className="flex shrink-0 gap-2">
                {hasContent && (
                  <button type="button" className="btn-secondary px-3" onClick={() => setConfirmation({ type: "reset" })} title="Empezar un pedido nuevo">
                    <FiRotateCcw size={16} /> <span className="hidden xl:inline">Nuevo pedido</span>
                  </button>
                )}
                <button type="button" className="btn-primary" onClick={openNewPerson}>
                  <FiPlus size={17} /> Añadir
                </button>
              </div>
            </div>

            <TablaPedidos
              personas={totals.personas}
              peopleCount={order.personas.length}
              modoReparto={order.modoReparto}
              onAdd={openNewPerson}
              onEdit={openEditPerson}
              onDelete={requestDeletePerson}
              onUpdatePayment={updatePayment}
            />
          </section>

          <ResumenPedido
            order={order}
            totals={totals}
            onSettingChange={updateSetting}
            onCopy={handleCopy}
            onExport={handleExport}
            copied={copied}
          />
        </div>
      </main>

      <footer className="border-t border-stone-200/70 py-8 dark:border-white/[0.07]">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-3 px-5 text-center text-xs text-stone-400 dark:text-stone-500 sm:px-8 md:flex-row md:text-left lg:px-12">
          <p>Hecho con 🍕 para que nadie ponga de más.</p>
          <p>
            Góndola Calculator · <a href="https://github.com/andresdrew02" target="_blank" rel="noreferrer" className="font-semibold text-stone-500 transition hover:text-brand-600 dark:text-stone-400 dark:hover:text-brand-400">Sobre el creador</a>
          </p>
        </div>
      </footer>

      <NewPersonaAndProductoForm
        isOpen={editor.isOpen}
        persona={editor.persona}
        onClose={closeEditor}
        onSave={savePerson}
      />

      <ConfirmDialog
        isOpen={Boolean(confirmation)}
        onClose={closeConfirmation}
        onConfirm={handleConfirm}
        title={confirmation?.type === "reset" ? "¿Empezar un pedido nuevo?" : `¿Eliminar a ${confirmation?.name ?? "esta persona"}?`}
        description={
          confirmation?.type === "reset"
            ? "Se borrarán todas las personas, productos, importes y notas de este dispositivo. Esta acción no se puede deshacer."
            : "También se eliminarán sus productos y su aportación. Los totales del resto se recalcularán automáticamente."
        }
        confirmLabel={confirmation?.type === "reset" ? "Sí, empezar de nuevo" : "Sí, eliminar"}
      />

      <ToastContainer position="bottom-right" autoClose={2800} hideProgressBar newestOnTop closeOnClick pauseOnFocusLoss draggable pauseOnHover theme={darkMode ? "dark" : "light"} />
    </div>
  );
}
