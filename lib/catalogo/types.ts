export const TIPOS_VEHICULO = [
  { value: "mototaxi", label: "Mototaxi" },
  { value: "moto_lineal", label: "Moto Lineal" },
  { value: "auto", label: "Auto" },
] as const;

export const CATEGORIAS = [
  { value: "llantas", label: "Llantas" },
  { value: "focos", label: "Focos" },
  { value: "timones", label: "Timones" },
  { value: "aceite", label: "Aceite" },
  { value: "tubo_escape", label: "Tubos de Escape" },
] as const;

export type TipoVehiculo = (typeof TIPOS_VEHICULO)[number]["value"];
export type CategoriaProducto = (typeof CATEGORIAS)[number]["value"];
export type TipoEntrega = "local" | "delivery";

export type Producto = {
  id: string;
  nombre: string;
  descripcion: string | null;
  categoria: CategoriaProducto;
  tipo_vehiculo: TipoVehiculo;
  precio: number;
  stock: number;
  imagen_url: string | null;
};

export type CartItem = {
  producto: Producto;
  cantidad: number;
};

export function labelTipoVehiculo(value: string) {
  return TIPOS_VEHICULO.find((t) => t.value === value)?.label ?? value;
}

export function labelCategoria(value: string) {
  return CATEGORIAS.find((c) => c.value === value)?.label ?? value;
}

export function formatPrecio(precio: number) {
  return `S/ ${Number(precio).toFixed(2)}`;
}
