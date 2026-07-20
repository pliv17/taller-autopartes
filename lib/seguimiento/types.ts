export const ESTADOS_PROGRESO = [
  { value: "recibido", label: "Recibido" },
  { value: "en_diagnostico", label: "En Diagnóstico" },
  { value: "en_reparacion", label: "En Reparación" },
  { value: "listo_entrega", label: "Listo para Entrega" },
] as const;

export type EstadoProgreso = (typeof ESTADOS_PROGRESO)[number]["value"];

export type EstadoOrden =
  | EstadoProgreso
  | "entregado"
  | "cancelado";

export type RepuestoInstalado = {
  nombre: string;
  cantidad: number;
};

export type SeguimientoOrden = {
  orden_id: string;
  placa: string;
  marca: string;
  modelo: string;
  tipo_vehiculo: string;
  mecanico: string;
  estado: EstadoOrden;
  fecha_ingreso: string;
  ultima_actualizacion: string;
  repuestos: RepuestoInstalado[];
  pago_estado?: string;
  total_repuestos?: number;
};

export function indiceEstadoProgreso(estado: EstadoOrden): number {
  const idx = ESTADOS_PROGRESO.findIndex((e) => e.value === estado);
  if (idx >= 0) return idx;
  if (estado === "entregado") return ESTADOS_PROGRESO.length - 1;
  return -1;
}

export function labelEstado(estado: EstadoOrden): string {
  if (estado === "entregado") return "Entregado";
  if (estado === "cancelado") return "Cancelado";
  return ESTADOS_PROGRESO.find((e) => e.value === estado)?.label ?? estado;
}
