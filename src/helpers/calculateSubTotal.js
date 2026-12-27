import { parseAmount, parseQuantity, roundAmount } from "./orderCalculations.js";

export function calculateSubTotal(productos) {
  return roundAmount(
    productos.reduce(
      (total, producto) =>
        total + parseAmount(producto.precio) * parseQuantity(producto.cantidad ?? 1),
      0,
    ),
  );
}
