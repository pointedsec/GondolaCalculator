# Góndola Calculator 🍕

Una calculadora de pedidos grupales para la Pizzería Góndola. Permite saber **cuánto paga cada persona, cuánto dinero falta y qué cambio hay que devolver** sin pulsar ningún botón de calcular: todo se actualiza mientras escribes.

## Funcionalidades

- **Cálculo en tiempo real** de subtotales, totales individuales, dinero aportado, deuda y cambio.
- **Personas y productos editables**, con cantidades y precios unitarios independientes.
- **Gastos compartidos**: el envío se reparte a partes iguales y el descuento se prorratea según el subtotal de productos.
- **Dos modos de reparto**: cada persona paga sus productos o el total se divide entre todo el grupo.
- Acción rápida **«Pone lo exacto»** para saldar la cuenta de una persona.
- **Resumen para WhatsApp**, con el detalle de cada persona y la cuenta general.
- **Exportación CSV** compatible con hojas de cálculo.
- **Guardado automático en el navegador** para no perder el pedido al recargar.
- Diseño responsive, modo claro/oscuro y confirmaciones antes de borrar datos.

Los datos se almacenan únicamente en `localStorage`; no se envían a ningún servidor.

## Tecnologías

- React 18
- Vite
- Tailwind CSS
- React Icons
- React Toastify

## Puesta en marcha

1. Clona el repositorio:

   ```bash
   git clone https://github.com/pointedsec/GondolaCalculator.git
   cd GondolaCalculator
   ```

2. Instala las dependencias:

   ```bash
   npm install
   ```

3. Inicia el servidor de desarrollo:

   ```bash
   npm run dev
   ```

4. Abre la dirección que muestre Vite, normalmente `http://localhost:5173`.

## Comandos

```bash
npm run dev       # Desarrollo
npm run build     # Build de producción
npm run preview   # Previsualizar el build
npm run lint      # Comprobación de ESLint
```

## Despliegue

La aplicación está publicada en Vercel: [Góndola Calculator](https://gondola-calculator.vercel.app/).

## Contribuciones

Las mejoras son bienvenidas. Abre una issue o envía una pull request con tu propuesta.

## Contacto

Proyecto creado por Andrés. Para sugerencias o comentarios: **pointed@parguelassinfronteras.com**.
