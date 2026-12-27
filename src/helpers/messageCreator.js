import { calculateOrder, parseAmount, parseQuantity } from "./orderCalculations.js";

function amount(value) {
  return `${Number(value).toFixed(2).replace(".", ",")} €`;
}

function dateLabel(date) {
  return new Intl.DateTimeFormat("es-ES", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).format(new Date(date));
}

export function messageCreator(order) {
  const totals = calculateOrder(order);
  let message = `🍕 *PEDIDO GÓNDOLA*\n📅 ${dateLabel(order.fecha)}\n`;
  message += `Reparto: ${order.modoReparto === "igualitario" ? "a partes iguales" : "por productos"}\n`;
  message += "━━━━━━━━━━━━━━━━━━━━\n\n";

  totals.personas.forEach((person, index) => {
    message += `*${index + 1}. ${person.nombre.trim()}*\n`;

    if (person.productos.length === 0) {
      message += "• Sin productos individuales\n";
    } else {
      person.productos.forEach((product) => {
        const quantity = parseQuantity(product.cantidad);
        message += `• ${quantity} × ${product.nombre.trim()} — ${amount(
          parseAmount(product.precio) * quantity,
        )}\n`;
      });
    }

    message += `Subtotal: ${amount(person.subtotal)}\n`;
    if (order.modoReparto === "igualitario") {
      message += `Ajuste de reparto: ${person.ajuste >= 0 ? "+" : "−"}${amount(
        Math.abs(person.ajuste),
      )}\n`;
    } else {
      if (person.envio > 0) message += `Envío: +${amount(person.envio)}\n`;
      if (person.descuento > 0) message += `Descuento: −${amount(person.descuento)}\n`;
    }

    message += `*Total: ${amount(person.total)}*\n`;
    message += `Aporta: ${amount(person.aportado)}\n`;
    if (person.debe > 0) message += `🔴 Debe: ${amount(person.debe)}\n`;
    if (person.cambio > 0) message += `🟢 Cambio: ${amount(person.cambio)}\n`;
    if (person.debe === 0 && person.cambio === 0) message += "✅ Cuenta saldada\n";
    message += "\n";
  });

  message += "━━━━━━━━━━━━━━━━━━━━\n";
  message += "*RESUMEN GENERAL*\n";
  message += `Productos: ${amount(totals.subtotalProductos)}\n`;
  if (totals.envio > 0) message += `Envío: +${amount(totals.envio)}\n`;
  if (totals.descuento > 0) message += `Descuento: −${amount(totals.descuento)}\n`;
  message += `*TOTAL DEL PEDIDO: ${amount(totals.total)}*\n`;
  message += `Total aportado: ${amount(totals.aportado)}\n`;
  if (totals.pendiente > 0) message += `Pendiente de cobro: ${amount(totals.pendiente)}\n`;
  if (totals.cambio > 0) message += `Cambio a devolver: ${amount(totals.cambio)}\n`;

  if (order.nota.trim()) {
    message += `\n📝 *Nota:* ${order.nota.trim()}\n`;
  }

  return message;
}
