const currencyFormatter = new Intl.NumberFormat("es-ES", {
  style: "currency",
  currency: "EUR",
});

export function roundAmount(value) {
  return Math.round((value + Number.EPSILON) * 100) / 100;
}

function normalizeAmount(value) {
  return String(value ?? "")
    .trim()
    .replace(/[€\s]/g, "")
    .replace(",", ".");
}

export function isValidAmount(value) {
  if (String(value ?? "").trim() === "") return false;
  const amount = Number(normalizeAmount(value));
  return Number.isFinite(amount) && amount >= 0;
}

export function parseAmount(value) {
  if (!isValidAmount(value)) return 0;
  return Number(normalizeAmount(value));
}

export function parseQuantity(value) {
  const quantity = Number(value);
  return Number.isFinite(quantity) && quantity > 0 ? Math.floor(quantity) : 1;
}

export function formatCurrency(value) {
  return currencyFormatter.format(Number.isFinite(value) ? value : 0);
}

function distribute(amount, weights) {
  if (weights.length === 0 || amount === 0) return weights.map(() => 0);

  const safeWeights = weights.map((weight) => Math.max(0, weight));
  const weightTotal = safeWeights.reduce((sum, weight) => sum + weight, 0);
  const finalWeights = weightTotal > 0 ? safeWeights : weights.map(() => 1);
  const finalWeightTotal = finalWeights.reduce((sum, weight) => sum + weight, 0);
  let distributed = 0;

  return finalWeights.map((weight, index) => {
    if (index === finalWeights.length - 1) {
      return roundAmount(amount - distributed);
    }

    const share = roundAmount((amount * weight) / finalWeightTotal);
    distributed = roundAmount(distributed + share);
    return share;
  });
}

export function calculateOrder(order) {
  const people = order.personas ?? [];
  const hasPeople = people.length > 0;
  const subtotals = people.map((person) =>
    roundAmount(
      person.productos.reduce(
        (sum, product) =>
          sum + parseAmount(product.precio) * parseQuantity(product.cantidad),
        0,
      ),
    ),
  );

  const productsTotal = roundAmount(
    subtotals.reduce((sum, subtotal) => sum + subtotal, 0),
  );
  const shipping = hasPeople ? roundAmount(parseAmount(order.envio)) : 0;
  const discount = hasPeople
    ? roundAmount(Math.min(parseAmount(order.descuento), productsTotal))
    : 0;
  const total = roundAmount(productsTotal + shipping - discount);

  const shippingShares = distribute(
    shipping,
    people.map(() => 1),
  );
  const discountShares = distribute(discount, subtotals);
  const equalShares = distribute(
    total,
    people.map(() => 1),
  );

  const calculatedPeople = people.map((person, index) => {
    const subtotal = subtotals[index];
    const personTotal =
      order.modoReparto === "igualitario"
        ? equalShares[index]
        : roundAmount(subtotal + shippingShares[index] - discountShares[index]);
    const paid = roundAmount(parseAmount(person.pago));
    const difference = roundAmount(paid - personTotal);

    return {
      ...person,
      subtotal,
      envio: shippingShares[index],
      descuento: discountShares[index],
      ajuste: roundAmount(personTotal - subtotal),
      total: personTotal,
      aportado: paid,
      debe: difference < 0 ? Math.abs(difference) : 0,
      cambio: difference > 0 ? difference : 0,
    };
  });

  const paid = roundAmount(
    calculatedPeople.reduce((sum, person) => sum + person.aportado, 0),
  );
  const pending = roundAmount(
    calculatedPeople.reduce((sum, person) => sum + person.debe, 0),
  );
  const change = roundAmount(
    calculatedPeople.reduce((sum, person) => sum + person.cambio, 0),
  );
  const productCount = people.reduce(
    (sum, person) =>
      sum +
      person.productos.reduce(
        (productSum, product) => productSum + parseQuantity(product.cantidad),
        0,
      ),
    0,
  );

  return {
    personas: calculatedPeople,
    subtotalProductos: productsTotal,
    envio: shipping,
    descuento: discount,
    total,
    aportado: paid,
    pendiente: pending,
    cambio: change,
    balance: roundAmount(paid - total),
    productCount,
  };
}

export function getInitials(name) {
  const words = name.trim().split(/\s+/).filter(Boolean);
  if (words.length === 0) return "?";
  return words
    .slice(0, 2)
    .map((word) => word.charAt(0).toUpperCase())
    .join("");
}
