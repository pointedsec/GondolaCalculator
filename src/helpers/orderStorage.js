import generateRandomId from "./generateId.js";

export const ORDER_STORAGE_KEY = "gondola-order-v2";

export function createEmptyOrder() {
  return {
    fecha: new Date().toISOString(),
    personas: [],
    envio: "",
    descuento: "",
    modoReparto: "productos",
    nota: "",
  };
}

function normalizeProduct(product) {
  return {
    id: product.id || generateRandomId(),
    nombre: String(product.nombre ?? ""),
    precio: String(product.precio ?? ""),
    cantidad: product.cantidad ?? 1,
  };
}

function normalizePerson(person) {
  return {
    id: person.id || generateRandomId(),
    nombre: String(person.nombre ?? ""),
    pago: String(person.pago ?? ""),
    productos: Array.isArray(person.productos)
      ? person.productos.map(normalizeProduct)
      : [],
  };
}

export function loadOrder() {
  try {
    const savedOrder = window.localStorage.getItem(ORDER_STORAGE_KEY);
    if (!savedOrder) return createEmptyOrder();

    const parsedOrder = JSON.parse(savedOrder);
    const parsedDate = new Date(parsedOrder.fecha);
    return {
      ...createEmptyOrder(),
      ...parsedOrder,
      fecha: Number.isNaN(parsedDate.getTime()) ? new Date().toISOString() : parsedOrder.fecha,
      personas: Array.isArray(parsedOrder.personas)
        ? parsedOrder.personas.map(normalizePerson)
        : [],
      modoReparto:
        parsedOrder.modoReparto === "igualitario" ? "igualitario" : "productos",
      envio: String(parsedOrder.envio ?? ""),
      descuento: String(parsedOrder.descuento ?? ""),
      nota: String(parsedOrder.nota ?? ""),
    };
  } catch {
    return createEmptyOrder();
  }
}
