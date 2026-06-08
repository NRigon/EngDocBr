import * as FileSystem from "expo-file-system";
import { LOCAL_ROOT_FOLDER } from "../config";

// Raiz local onde as fotos ficam organizadas:
//   <documentDirectory>/ObraFoto/<obra>/<AAAA-MM-DD>/<arquivo>.jpg
const ROOT = `${FileSystem.documentDirectory}${LOCAL_ROOT_FOLDER}/`;

// Remove caracteres inválidos para nome de pasta/arquivo.
export function sanitize(name) {
  return String(name || "Sem obra")
    .replace(/[\/\\:*?"<>|]/g, "_")
    .trim() || "Sem obra";
}

// Chave de dia local no formato AAAA-MM-DD (igual ao usado no banco).
export function dayKey(ts) {
  const d = new Date(ts);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

// Pasta de uma obra/dia (cria se não existir) e devolve o caminho.
export async function ensureFolder(obra, ts) {
  const dir = `${ROOT}${sanitize(obra)}/${dayKey(ts)}/`;
  await FileSystem.makeDirectoryAsync(dir, { intermediates: true });
  return dir;
}

// Copia a foto de origem (cache da câmera) para a pasta estruturada.
// Devolve a nova URI; em caso de falha, mantém a URI original.
export async function storePhoto(sourceUri, obra, ts, fileName) {
  try {
    const dir = await ensureFolder(obra, ts);
    const dest = dir + fileName;
    await FileSystem.copyAsync({ from: sourceUri, to: dest });
    return dest;
  } catch (e) {
    console.warn("storePhoto falhou, mantendo URI original:", e?.message || e);
    return sourceUri;
  }
}

// Caminho amigável exibido na UI (sem o prefixo do sistema de arquivos).
export function folderLabel(obra, ts) {
  return `${LOCAL_ROOT_FOLDER}/${sanitize(obra)}/${dayKey(ts)}`;
}
