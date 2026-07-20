"use client";

import { useMemo, useState, useTransition } from "react";
import { crearPedido } from "@/app/actions/crear-pedido";
import { ModalPago } from "../ordenes/modal-pago";
import { procesarPagoPedidoCulqi } from "@/app/actions/pago-culqi";
import {
  CATEGORIAS,
  TIPOS_VEHICULO,
  formatPrecio,
  type CartItem,
  type CategoriaProducto,
  type Producto,
  type TipoEntrega,
  type TipoVehiculo,
} from "@/lib/catalogo/types";

type Props = {
  productos: Producto[];
};

export function CatalogoClient({ productos }: Props) {
  const [tipoVehiculo, setTipoVehiculo] = useState<TipoVehiculo | "">("");
  const [categoria, setCategoria] = useState<CategoriaProducto | "">("");
  const [cart, setCart] = useState<CartItem[]>([]);
  const [tipoEntrega, setTipoEntrega] = useState<TipoEntrega>("local");
  const [direccion, setDireccion] = useState("");
  const [error, setError] = useState<string | null>(null);
  
  const [success, setSuccess] = useState<{
    codigoPedido: string;
    total: number;
    pagado?: boolean;
    referencia?: string;
  } | null>(null);

  const [pagoPendiente, setPagoPendiente] = useState<{
    pedidoId: string;
    codigoPedido: string;
    total: number;
  } | null>(null);

  const [cartOpen, setCartOpen] = useState(false);
  const [isPending, startTransition] = useTransition();

  const filtrosListos = Boolean(tipoVehiculo && categoria);

  const filtrados = useMemo(() => {
    if (!filtrosListos) return [];
    return productos.filter(
      (p) => p.tipo_vehiculo === tipoVehiculo && p.categoria === categoria
    );
  }, [productos, tipoVehiculo, categoria, filtrosListos]);

  const totalItems = cart.reduce((n, i) => n + i.cantidad, 0);
  const totalMonto = cart.reduce(
    (n, i) => n + Number(i.producto.precio) * i.cantidad,
    0
  );

  function addToCart(producto: Producto) {
    setError(null);
    setCart((prev) => {
      const existing = prev.find((i) => i.producto.id === producto.id);
      if (existing) {
        if (existing.cantidad >= producto.stock) return prev;
        return prev.map((i) =>
          i.producto.id === producto.id
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      if (producto.stock < 1) return prev;
      return [...prev, { producto, cantidad: 1 }];
    });
    setCartOpen(true);
  }

  function updateCantidad(productoId: string, cantidad: number) {
    setCart((prev) =>
      prev
        .map((i) => {
          if (i.producto.id !== productoId) return i;
          const next = Math.min(Math.max(cantidad, 0), i.producto.stock);
          return { ...i, cantidad: next };
        })
        .filter((i) => i.cantidad > 0)
    );
  }

  function submitPedido(tipoPago: "caja" | "culqi") {
    setError(null);
    startTransition(async () => {
      const result = await crearPedido({
        tipoEntrega,
        direccionDelivery: direccion,
        items: cart.map((i) => ({
          productoId: i.producto.id,
          cantidad: i.cantidad,
        })),
      });

      if (!result.ok) {
        setError(result.error);
        return;
      }

      const { pedidoId, codigoPedido, total } = result;

      if (tipoPago === "culqi") {
        setPagoPendiente({ pedidoId, codigoPedido, total });
        setCart([]);
        setCartOpen(false);
        setDireccion("");
        setTipoEntrega("local");
      } else {
        setSuccess({
          codigoPedido,
          total,
          pagado: false,
        });
        setCart([]);
        setCartOpen(false);
        setDireccion("");
        setTipoEntrega("local");
      }
    });
  }

  if (success) {
    return (
      <div className="mx-auto max-w-lg space-y-6 px-4 py-10">
        <div className="space-y-2 border-b border-zinc-200 pb-6">
          <p className="text-sm font-medium uppercase tracking-wide text-emerald-700">
            {success.pagado ? "Pedido pagado con éxito" : "Pedido registrado"}
          </p>
          <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
            Guarda tu código
          </h1>
          <p className="text-sm text-zinc-600">
            {success.pagado 
              ? "Tu pago ha sido procesado correctamente con tarjeta a través de Culqi."
              : "Preséntalo en el taller o úsalo para seguimiento del pedido."}
          </p>
        </div>
        <div className="space-y-2">
          <p className="text-sm text-zinc-500">Código de pedido</p>
          <p className="font-mono text-3xl font-semibold tracking-wider text-zinc-900">
            {success.codigoPedido}
          </p>
          <p className="text-sm text-zinc-600">
            Total: {formatPrecio(success.total)}
          </p>
          {success.pagado && success.referencia && (
            <p className="text-xs font-mono text-zinc-500 mt-2 bg-zinc-50 p-2 border border-zinc-200">
              Ref Culqi: {success.referencia}
            </p>
          )}
        </div>
        <button
          type="button"
          onClick={() => setSuccess(null)}
          className="w-full bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800"
        >
          Seguir comprando
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl pb-28">
      <header className="space-y-2 border-b border-zinc-200 px-4 py-6">
        <h1 className="text-2xl font-semibold tracking-tight text-zinc-900">
          Catálogo de repuestos
        </h1>
        <p className="text-sm text-zinc-600">
          Elige tipo de vehículo y categoría para ver productos.
        </p>
      </header>

      <section className="sticky top-0 z-10 border-b border-zinc-200 bg-zinc-50/95 px-4 py-4 backdrop-blur">
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Tipo de vehículo
            </span>
            <select
              value={tipoVehiculo}
              onChange={(e) =>
                setTipoVehiculo(e.target.value as TipoVehiculo | "")
              }
              className="w-full border border-zinc-300 bg-white px-3 py-3 text-base text-zinc-900 outline-none focus:border-zinc-900 sm:py-2.5 sm:text-sm"
            >
              <option value="">Selecciona…</option>
              {TIPOS_VEHICULO.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.label}
                </option>
              ))}
            </select>
          </label>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
              Categoría
            </span>
            <select
              value={categoria}
              onChange={(e) =>
                setCategoria(e.target.value as CategoriaProducto | "")
              }
              className="w-full border border-zinc-300 bg-white px-3 py-3 text-base text-zinc-900 outline-none focus:border-zinc-900 sm:py-2.5 sm:text-sm"
            >
              <option value="">Selecciona…</option>
              {CATEGORIAS.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      <section className="px-4 py-4">
        {!filtrosListos ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            Selecciona ambos filtros para ver el catálogo.
          </p>
        ) : filtrados.length === 0 ? (
          <p className="py-10 text-center text-sm text-zinc-500">
            No hay productos para esta combinación.
          </p>
        ) : (
          <ul className="divide-y divide-zinc-200 border-y border-zinc-200 bg-white">
            {filtrados.map((producto) => {
              const enCarrito = cart.find(
                (i) => i.producto.id === producto.id
              )?.cantidad;
              const sinStock = producto.stock < 1;
              return (
                <li
                  key={producto.id}
                  className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <p className="font-medium text-zinc-900">
                      {producto.nombre}
                    </p>
                    {producto.descripcion ? (
                      <p className="text-sm text-zinc-500">
                        {producto.descripcion}
                      </p>
                    ) : null}
                    <p className="text-sm text-zinc-600">
                      {formatPrecio(Number(producto.precio))}
                      <span className="mx-2 text-zinc-300">·</span>
                      Stock: {producto.stock}
                      {enCarrito ? (
                        <span className="ml-2 text-emerald-700">
                          ({enCarrito} en carrito)
                        </span>
                      ) : null}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={sinStock}
                    onClick={() => addToCart(producto)}
                    className="w-full py-3 text-sm font-medium text-white bg-zinc-900 hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300 sm:w-auto sm:shrink-0 sm:px-4 sm:py-2.5"
                  >
                    {sinStock ? "Sin stock" : "Agregar al carrito"}
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </section>

      {totalItems > 0 ? (
        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="fixed bottom-0 left-0 right-0 z-20 flex items-center justify-between bg-zinc-900 px-4 py-4 text-sm font-medium text-white shadow-lg pb-[max(1rem,env(safe-area-inset-bottom))] sm:bottom-4 sm:left-4 sm:right-4 sm:mx-auto sm:max-w-3xl sm:py-3.5"
        >
          <span>Ver pedido ({totalItems})</span>
          <span>{formatPrecio(totalMonto)}</span>
        </button>
      ) : null}

      {cartOpen ? (
        <div className="fixed inset-0 z-30 flex items-end justify-center bg-black/40 sm:items-center">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="cart-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto bg-white p-4 shadow-xl sm:rounded-sm"
          >
            <div className="mb-4 flex items-center justify-between">
              <h2
                id="cart-title"
                className="text-lg font-semibold text-zinc-900"
              >
                Tu pedido
              </h2>
              <button
                type="button"
                onClick={() => setCartOpen(false)}
                className="text-sm text-zinc-500 hover:text-zinc-900"
              >
                Cerrar
              </button>
            </div>

            {cart.length === 0 ? (
              <p className="py-6 text-center text-sm text-zinc-500">
                El carrito está vacío.
              </p>
            ) : (
              <div className="space-y-5">
                <ul className="divide-y divide-zinc-200 border-y border-zinc-200">
                  {cart.map((item) => (
                    <li
                      key={item.producto.id}
                      className="flex items-center justify-between gap-3 py-3"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-zinc-900">
                          {item.producto.nombre}
                        </p>
                        <p className="text-xs text-zinc-500">
                          {formatPrecio(Number(item.producto.precio))} c/u
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          aria-label="Quitar uno"
                          onClick={() =>
                            updateCantidad(
                              item.producto.id,
                              item.cantidad - 1
                            )
                          }
                          className="h-8 w-8 border border-zinc-300 text-zinc-700 hover:bg-zinc-50"
                        >
                          −
                        </button>
                        <span className="w-6 text-center text-sm tabular-nums">
                          {item.cantidad}
                        </span>
                        <button
                          type="button"
                          aria-label="Agregar uno"
                          disabled={item.cantidad >= item.producto.stock}
                          onClick={() =>
                            updateCantidad(
                              item.producto.id,
                              item.cantidad + 1
                            )
                          }
                          className="h-8 w-8 border border-zinc-300 text-zinc-700 hover:bg-zinc-50 disabled:opacity-40"
                        >
                          +
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                <fieldset className="space-y-3">
                  <legend className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Tipo de entrega
                  </legend>
                  <label className="flex items-center gap-2 text-sm text-zinc-800">
                    <input
                      type="radio"
                      name="entrega"
                      checked={tipoEntrega === "local"}
                      onChange={() => setTipoEntrega("local")}
                    />
                    Recojo en local
                  </label>
                  <label className="flex items-center gap-2 text-sm text-zinc-800">
                    <input
                      type="radio"
                      name="entrega"
                      checked={tipoEntrega === "delivery"}
                      onChange={() => setTipoEntrega("delivery")}
                    />
                    Delivery
                  </label>
                  {tipoEntrega === "delivery" ? (
                    <input
                      type="text"
                      value={direccion}
                      onChange={(e) => setDireccion(e.target.value)}
                      placeholder="Dirección de entrega"
                      className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
                    />
                  ) : null}
                </fieldset>

                {error ? (
                  <p
                    role="alert"
                    className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
                  >
                    {error}
                  </p>
                ) : null}

                <div className="flex items-center justify-between text-sm">
                  <span className="text-zinc-600">Total</span>
                  <span className="font-semibold tabular-nums text-zinc-900">
                    {formatPrecio(totalMonto)}
                  </span>
                </div>

                <div className="space-y-2">
                  <button
                    type="button"
                    disabled={isPending || cart.length === 0}
                    onClick={() => submitPedido("culqi")}
                    className="w-full bg-zinc-900 px-4 py-3 text-sm font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:bg-zinc-300"
                  >
                    {isPending ? "Procesando…" : "Pagar con Tarjeta (Culqi)"}
                  </button>
                  <button
                    type="button"
                    disabled={isPending || cart.length === 0}
                    onClick={() => submitPedido("caja")}
                    className="w-full border border-zinc-300 bg-white px-4 py-3 text-sm font-medium text-zinc-900 hover:bg-zinc-100 disabled:cursor-not-allowed disabled:bg-zinc-300"
                  >
                    {isPending ? "Procesando…" : "Reservar y Pagar en Taller/Caja"}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      ) : null}

      {pagoPendiente && (
        <ModalPago
          monto={pagoPendiente.total}
          onPay={async () => {
            return await procesarPagoPedidoCulqi(pagoPendiente.pedidoId, pagoPendiente.total);
          }}
          onSuccess={(ref) => {
            setSuccess({
              codigoPedido: pagoPendiente.codigoPedido,
              total: pagoPendiente.total,
              pagado: true,
              referencia: ref,
            });
            setPagoPendiente(null);
          }}
          onClose={() => {
            setSuccess({
              codigoPedido: pagoPendiente.codigoPedido,
              total: pagoPendiente.total,
              pagado: false,
            });
            setPagoPendiente(null);
          }}
        />
      )}
    </div>
  );
}
