import {
  ESTADOS_PROGRESO,
  indiceEstadoProgreso,
  type EstadoOrden,
} from "@/lib/seguimiento/types";

type Props = {
  estado: EstadoOrden;
};

export function BarraProgreso({ estado }: Props) {
  const actual = indiceEstadoProgreso(estado);
  const cancelado = estado === "cancelado";

  return (
    <div className="space-y-3">
      <ol className="grid grid-cols-2 gap-1 sm:grid-cols-4">
        {ESTADOS_PROGRESO.map((paso, index) => {
          const alcanzado = !cancelado && actual >= index;
          const esActual = !cancelado && actual === index;

          return (
            <li key={paso.value} className="flex flex-col items-center gap-2">
              <span
                className={[
                  "flex h-8 w-8 items-center justify-center rounded-full text-xs font-semibold",
                  cancelado
                    ? "bg-zinc-200 text-zinc-400"
                    : alcanzado
                      ? "bg-emerald-700 text-white"
                      : "bg-zinc-200 text-zinc-500",
                  esActual ? "ring-2 ring-emerald-700 ring-offset-2" : "",
                ].join(" ")}
                aria-current={esActual ? "step" : undefined}
              >
                {index + 1}
              </span>
              <span
                className={[
                  "text-center text-[10px] leading-tight sm:text-xs",
                  alcanzado && !cancelado
                    ? "font-medium text-zinc-900"
                    : "text-zinc-500",
                ].join(" ")}
              >
                {paso.label}
              </span>
            </li>
          );
        })}
      </ol>

      <div
        className="h-1.5 overflow-hidden rounded-full bg-zinc-200"
        role="progressbar"
        aria-valuemin={0}
        aria-valuemax={ESTADOS_PROGRESO.length - 1}
        aria-valuenow={cancelado ? 0 : Math.max(actual, 0)}
        aria-label="Progreso del servicio"
      >
        <div
          className={`h-full transition-all duration-500 ease-out ${
            cancelado ? "bg-zinc-400" : "bg-emerald-700"
          }`}
          style={{
            width: cancelado
              ? "0%"
              : `${((Math.max(actual, 0) + 1) / ESTADOS_PROGRESO.length) * 100}%`,
          }}
        />
      </div>

      {cancelado ? (
        <p className="text-sm font-medium text-red-700">Orden cancelada</p>
      ) : null}
    </div>
  );
}
