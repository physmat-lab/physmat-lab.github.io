// WebAssembly ESM Loader
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
export async function loadWasm() {
  const bytes = fs.readFileSync(new URL('./viral_circuit_breaker.wasm', import.meta.url));
  const { instance } = await WebAssembly.instantiate(bytes, {});
  return instance.exports;
}
