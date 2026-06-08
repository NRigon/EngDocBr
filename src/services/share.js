import * as FileSystem from "expo-file-system";
import Share from "react-native-share";

// Pasta temporária (cache) de onde as fotos são efetivamente compartilhadas.
const STAGE_DIR = `${FileSystem.cacheDirectory}share/`;

// Nome de arquivo seguro (sem acentos / caracteres especiais) para o
// FileProvider e para os apps de destino (Drive, WhatsApp, etc.).
function asciiName(uri, i) {
  const base = (uri.split("/").pop() || `foto_${i}.jpg`)
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")   // remove acentos
    .replace(/[^A-Za-z0-9._-]/g, "_"); // troca o resto por _
  return /\.jpe?g$/i.test(base) ? base : `${base}.jpg`;
}

// Copia as fotos para o cache com nomes ASCII. Isso evita falhas do
// FileProvider com caminhos acentuados (ex.: "Edifício Aurora") — causa comum
// de "o app de destino abre e não faz nada".
async function stage(uris) {
  try {
    await FileSystem.deleteAsync(STAGE_DIR, { idempotent: true });
  } catch {}
  await FileSystem.makeDirectoryAsync(STAGE_DIR, { intermediates: true });

  const out = [];
  for (let i = 0; i < uris.length; i++) {
    const from = uris[i];
    const to = `${STAGE_DIR}${i}_${asciiName(from, i)}`;
    try {
      await FileSystem.copyAsync({ from, to });
      out.push(to);
    } catch (e) {
      console.warn("stage copy falhou, usando original:", e?.message || e);
      out.push(from);
    }
  }
  return out;
}

function toFileUrl(uri) {
  if (!uri) return null;
  return uri.startsWith("file://") || uri.startsWith("content://")
    ? uri
    : `file://${uri}`;
}

function isCancel(e) {
  const m = String(e?.message || e?.error || e || "").toLowerCase();
  return (
    e?.dismissedAction === true ||
    m.includes("cancel") ||
    m.includes("did not share") ||
    m.includes("user did not")
  );
}

// Compartilha VÁRIAS fotos de uma vez (ACTION_SEND_MULTIPLE no Android).
// Retorna true se concluído, false se cancelado. Lança erro real (não-cancelamento)
// para a tela poder avisar o usuário.
export async function sharePhotos(uris, { title = "Enviar fotos da obra" } = {}) {
  const valid = (uris || []).filter(Boolean);
  if (valid.length === 0) return false;

  const staged = await stage(valid);
  const urls = staged.map(toFileUrl).filter(Boolean);

  try {
    const res = await Share.open({
      title,
      urls,
      type: "image/jpeg",
      failOnCancel: false,
    });
    return !res?.dismissedAction;
  } catch (e) {
    if (isCancel(e)) return false;
    throw e;
  }
}

// Atalho para compartilhar uma única foto.
export async function sharePhoto(uri, opts) {
  return sharePhotos([uri], opts);
}
