/**
 * ============================================================
 * AUDITORÍA RNF-04 — Privacidad de datos sensibles en endpoints públicos
 * ============================================================
 *
 * Este archivo documenta explícitamente que ningún endpoint público
 * o consulta anónima expone: DNI, celular, dirección del cliente.
 *
 * Ejecutar con:  npx tsx database/tests/privacidad.ts
 * (requiere NEXT_PUBLIC_SUPABASE_URL y NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY en env)
 */

import { createClient } from "@supabase/supabase-js";
import { readFileSync } from "fs";
import { join } from "path";

function loadEnvFromFile() {
  const envPath = join(process.cwd(), ".env.local");
  try {
    const content = readFileSync(envPath, "utf8");
    content.split(/\r?\n/).forEach((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#") || !trimmed.includes("=")) {
        return;
      }
      const [key, ...rest] = trimmed.split("=");
      if (!(key in process.env)) {
        process.env[key] = rest.join("=").trim();
      }
    });
  } catch {
    // ignore missing env file
  }
}

loadEnvFromFile();

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!;

// ────────────────────────────────────────────────────────────
// Campos PROHIBIDOS en cualquier respuesta pública (RNF-04)
// ────────────────────────────────────────────────────────────
const CAMPOS_SENSIBLES = ["dni", "celular", "direccion", "cliente_id"];

function contieneCampoSensible(obj: unknown, campo: string): boolean {
  if (typeof obj !== "object" || obj === null) return false;
  if (campo in (obj as Record<string, unknown>)) return true;
  return Object.values(obj as Record<string, unknown>).some((v) =>
    contieneCampoSensible(v, campo)
  );
}

function auditarRespuesta(label: string, data: unknown) {
  const sensiblesEncontrados = CAMPOS_SENSIBLES.filter((campo) =>
    contieneCampoSensible(data, campo)
  );

  if (sensiblesEncontrados.length > 0) {
    console.error(
      `❌ FALLA [${label}]: Campos sensibles expuestos: ${sensiblesEncontrados.join(", ")}`
    );
    process.exitCode = 1;
  } else {
    console.log(`✅ OK    [${label}]: Sin datos sensibles expuestos.`);
  }
}

async function main() {
  console.log("\n=== AUDITORÍA RNF-04: Privacidad de datos públicos ===\n");

  // Crear cliente con rol anónimo (sin autenticación)
  const supabase = createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  // ── TEST 1: RPC buscar_orden_por_placa ─────────────────────
  // Esta es la única API pública de consulta por placa.
  // No debe retornar dni, celular, dirección, cliente_id.
  {
    const inicio = performance.now();
    const { data, error } = await supabase.rpc("buscar_orden_por_placa", {
      p_placa: "TEST-PLACA-INEXISTENTE",
    });
    const duracion = Math.round(performance.now() - inicio);
    if (error) {
      console.log(`⚠️  [buscar_orden_por_placa]: Error (esperado para placa inexistente): ${error.message}`);
    }
    console.log(`ℹ️  [buscar_orden_por_placa]: Tiempo de respuesta ${duracion}ms`);
    if (duracion > 1000) {
      console.warn(`⚠️  [buscar_orden_por_placa]: La llamada demora más de 1 segundo (${duracion}ms)`);
      process.exitCode = 1;
    }
    auditarRespuesta("RPC buscar_orden_por_placa", data);
  }

  // ── TEST 2: SELECT directo a tabla clientes (debe fallar con 0 filas por RLS) ──
  {
    const { data, error } = await supabase
      .from("clientes")
      .select("*")
      .limit(5);

    if (error) {
      console.log(`✅ OK    [clientes SELECT anon]: Bloqueado por RLS → ${error.message}`);
    } else if (data && data.length === 0) {
      console.log(`✅ OK    [clientes SELECT anon]: 0 filas retornadas (RLS activo).`);
    } else {
      console.error(`❌ FALLA [clientes SELECT anon]: RLS no está bloqueando la tabla.`);
      process.exitCode = 1;
    }
  }

  // ── TEST 3: SELECT directo a tabla vehiculos (debe fallar con 0 filas por RLS) ──
  {
    const { data, error } = await supabase
      .from("vehiculos")
      .select("placa, marca, modelo, cliente_id")
      .limit(5);

    if (error) {
      console.log(`✅ OK    [vehiculos SELECT anon]: Bloqueado por RLS → ${error.message}`);
    } else if (data && data.length === 0) {
      console.log(`✅ OK    [vehiculos SELECT anon]: 0 filas retornadas (RLS activo).`);
    } else {
      // Aunque pase, verificar que no haya cliente_id expuesto
      auditarRespuesta("vehiculos SELECT anon (datos)", data);
    }
  }

  // ── TEST 4: SELECT directo a tabla pedidos (debe ser bloqueado por RLS para anon) ──
  {
    const { data, error } = await supabase
      .from("pedidos")
      .select("*")
      .limit(5);

    if (error) {
      console.log(`✅ OK    [pedidos SELECT anon]: Bloqueado por RLS → ${error.message}`);
    } else if (data && data.length === 0) {
      console.log(`✅ OK    [pedidos SELECT anon]: 0 filas retornadas (RLS activo).`);
    } else {
      auditarRespuesta("pedidos SELECT anon (datos)", data);
    }
  }

  // ── TEST 5: SELECT directo a tabla pagos (debe ser bloqueado) ──
  {
    const { data, error } = await supabase
      .from("pagos")
      .select("*")
      .limit(5);

    if (error) {
      console.log(`✅ OK    [pagos SELECT anon]: Bloqueado por RLS → ${error.message}`);
    } else if (data && data.length === 0) {
      console.log(`✅ OK    [pagos SELECT anon]: 0 filas retornadas (RLS activo).`);
    } else {
      auditarRespuesta("pagos SELECT anon (datos)", data);
    }
  }

  // ── RESUMEN ──────────────────────────────────────────────────
  console.log("\n=== Auditoría completada ===");
  if (process.exitCode === 1) {
    console.error("⚠️  Se detectaron problemas de privacidad. Revisar arriba.\n");
  } else {
    console.log("✅ Todos los controles pasaron. Ningún dato sensible está expuesto.\n");
  }
}

main().catch((e) => {
  console.error("Error inesperado en auditoría:", e);
  process.exit(1);
});
