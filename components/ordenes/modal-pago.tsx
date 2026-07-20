"use client";

import { useState, useTransition } from "react";
import { formatPrecio } from "@/lib/catalogo/types";
import type { PagoCulqiResult } from "@/app/actions/pago-culqi";

type Props = {
  monto: number;
  onPay: () => Promise<PagoCulqiResult>;
  onSuccess: (referencia: string) => void;
  onClose: () => void;
};

export function ModalPago({ monto, onPay, onSuccess, onClose }: Props) {
  const [tarjeta, setTarjeta] = useState("");
  const [expiracion, setExpiracion] = useState("");
  const [cvv, setCvv] = useState("");
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [step, setStep] = useState<"form" | "loading" | "success">("form");
  const [referencia, setReferencia] = useState("");
  const [isPending, startTransition] = useTransition();

  function formatTarjeta(val: string) {
    const clean = val.replace(/\D/g, "").slice(0, 16);
    setTarjeta(clean);
  }

  function formatExpiracion(val: string) {
    let clean = val.replace(/\D/g, "");
    if (clean.length > 2) {
      clean = clean.slice(0, 2) + "/" + clean.slice(2, 4);
    }
    setExpiracion(clean.slice(0, 5));
  }

  function formatCvv(val: string) {
    const clean = val.replace(/\D/g, "").slice(0, 3);
    setCvv(clean);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    // Validaciones básicas
    if (tarjeta.length !== 16) {
      setError("El número de tarjeta debe tener 16 dígitos.");
      return;
    }
    if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(expiracion)) {
      setError("La fecha de expiración debe tener el formato MM/YY.");
      return;
    }
    const [mes, anio] = expiracion.split("/").map(Number);
    const ahora = new Date();
    const anioActual = ahora.getFullYear() % 100;
    const mesActual = ahora.getMonth() + 1;
    if (anio < anioActual || (anio === anioActual && mes < mesActual)) {
      setError("La tarjeta ha expirado.");
      return;
    }
    if (cvv.length !== 3) {
      setError("El CVV debe tener 3 dígitos.");
      return;
    }
    if (!email.includes("@")) {
      setError("Ingresa un correo electrónico válido.");
      return;
    }

    // Iniciar simulación de procesamiento Culqi
    setStep("loading");
    
    // Esperar 1.5s para simular procesamiento
    await new Promise((resolve) => setTimeout(resolve, 1500));

    startTransition(async () => {
      const res = await onPay();
      if (!res.ok) {
        setError(res.error);
        setStep("form");
      } else {
        setReferencia(res.referencia);
        setStep("success");
        setTimeout(() => {
          onSuccess(res.referencia);
        }, 1500);
      }
    });
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/40 p-0 sm:items-center sm:p-4">
      <div className="w-full max-w-md bg-white border border-zinc-200 shadow-xl max-h-[95dvh] overflow-y-auto sm:max-h-[90vh]">
        {step === "form" && (
          <>
            <div className="flex items-center justify-between border-b border-zinc-200 px-4 py-3">
              <h2 className="text-sm font-semibold text-zinc-900">
                Pagar con tarjeta (Simulación Culqi)
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-sm text-zinc-500 hover:text-zinc-900"
              >
                Cerrar
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-4 space-y-4">
              <div className="text-sm text-zinc-600 mb-2">
                Monto a pagar:{" "}
                <span className="font-semibold text-zinc-900 font-mono text-base">
                  {formatPrecio(monto)}
                </span>
              </div>

              {error && (
                <div
                  role="alert"
                  className="border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-800"
                >
                  {error}
                </div>
              )}

              {/* Número de tarjeta */}
              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Número de tarjeta
                </span>
                <input
                  type="text"
                  required
                  value={tarjeta}
                  onChange={(e) => formatTarjeta(e.target.value)}
                  placeholder="4111 1111 1111 1111"
                  className="w-full border border-zinc-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-zinc-900"
                />
              </label>

              {/* Expiración y CVV */}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    Expiración (MM/YY)
                  </span>
                  <input
                    type="text"
                    required
                    value={expiracion}
                    onChange={(e) => formatExpiracion(e.target.value)}
                    placeholder="12/28"
                    className="w-full border border-zinc-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-zinc-900"
                  />
                </label>

                <label className="block space-y-1.5">
                  <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                    CVV
                  </span>
                  <input
                    type="password"
                    required
                    value={cvv}
                    onChange={(e) => formatCvv(e.target.value)}
                    placeholder="123"
                    className="w-full border border-zinc-300 px-3 py-2.5 text-sm font-mono outline-none focus:border-zinc-900"
                  />
                </label>
              </div>

              {/* Email */}
              <label className="block space-y-1.5">
                <span className="text-xs font-medium uppercase tracking-wide text-zinc-500">
                  Correo electrónico
                </span>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="cliente@ejemplo.com"
                  className="w-full border border-zinc-300 px-3 py-2.5 text-sm outline-none focus:border-zinc-900"
                />
              </label>

              <button
                type="submit"
                disabled={isPending}
                className="w-full bg-zinc-900 py-3 text-sm font-medium text-white hover:bg-zinc-800 transition-colors disabled:bg-zinc-300"
              >
                Procesar Pago
              </button>
            </form>
          </>
        )}

        {step === "loading" && (
          <div className="p-8 flex flex-col items-center justify-center space-y-4">
            <div className="animate-spin h-8 w-8 border-2 border-zinc-950 border-t-transparent" />
            <p className="text-sm font-medium text-zinc-900">
              Conectando con pasarela Culqi…
            </p>
            <p className="text-xs text-zinc-500">
              Por favor, no recargues la página.
            </p>
          </div>
        )}

        {step === "success" && (
          <div className="p-8 flex flex-col items-center justify-center space-y-4 border border-emerald-200 bg-emerald-50 text-emerald-800">
            <svg
              className="h-12 w-12 text-emerald-700"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
            </svg>
            <h3 className="text-lg font-semibold uppercase tracking-wide text-emerald-800">
              ¡Pago Exitoso!
            </h3>
            <p className="text-sm text-center">
              Tu transacción ha sido aprobada por Culqi.
            </p>
            <div className="text-xs font-mono text-zinc-600 bg-white p-2 border border-zinc-200 w-full text-center">
              Ref: {referencia}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
