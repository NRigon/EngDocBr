import * as Print from "expo-print";
import * as Sharing from "expo-sharing";
import * as FileSystem from "expo-file-system";
import { Asset } from "expo-asset";

const fmtDate = (ts) =>
  new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

const fmtDay = (ts) =>
  new Date(ts).toLocaleDateString("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });

// Carrega o logo do app (asset empacotado) como base64, uma vez.
let logoB64 = null;
async function getLogo() {
  if (logoB64 !== null) return logoB64;
  try {
    const asset = Asset.fromModule(require("../../assets/brand_logo.png"));
    await asset.downloadAsync();
    logoB64 = await FileSystem.readAsStringAsync(asset.localUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
  } catch {
    logoB64 = "";
  }
  return logoB64;
}

async function imgTag(uri) {
  try {
    const b64 = await FileSystem.readAsStringAsync(uri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    return `<img class="foto" src="data:image/jpeg;base64,${b64}" />`;
  } catch {
    return `<div class="missing">Imagem indisponível</div>`;
  }
}

async function cardHtml(f) {
  const tag = await imgTag(f.localUri);
  return `
    <div class="card">
      ${tag}
      <div class="info">
        <h3>${f.etapa || "Registro"}</h3>
        <p class="legenda">${f.legenda || ""}</p>
        <table>
          <tr><td>Obra</td><td>${f.obra || "-"}</td></tr>
          <tr><td>Torre/Bloco</td><td>${f.torre || "-"}</td></tr>
          <tr><td>Pavimento</td><td>${f.pavimento || "-"}</td></tr>
          <tr><td>Local</td><td>${f.ambiente || "-"}</td></tr>
          <tr><td>Data</td><td>${fmtDate(f.createdAt)}</td></tr>
          ${f.lat ? `<tr><td>GPS</td><td>${f.lat.toFixed(5)}, ${f.lng.toFixed(5)}</td></tr>` : ""}
        </table>
      </div>
    </div>`;
}

// fotos: array de registros do banco. meta: { titulo, subtitulo, responsavel }
export async function gerarRelatorioPDF(fotos, meta = {}) {
  const logo = await getLogo();
  const logoImg = logo ? `<img class="logo" src="data:image/png;base64,${logo}" />` : "";

  // --- Dados da capa ---
  const datas = fotos.map((f) => f.createdAt).sort((a, b) => a - b);
  const periodo = datas.length
    ? (fmtDay(datas[0]) === fmtDay(datas[datas.length - 1])
        ? fmtDay(datas[0])
        : `${fmtDay(datas[0])} a ${fmtDay(datas[datas.length - 1])}`)
    : "-";
  const obraNome = meta.subtitulo || [...new Set(fotos.map((f) => f.obra))].join(", ") || "-";
  const etapasUnicas = [...new Set(fotos.map((f) => f.etapa).filter(Boolean))];

  const capa = `
    <div class="cover">
      ${logoImg ? `<img class="cover-logo" src="data:image/png;base64,${logo}" />` : ""}
      <div class="cover-brand">EngDoc<span>Br</span></div>
      <div class="cover-title">${meta.titulo || "Relatório Fotográfico de Obra"}</div>
      <div class="cover-obra">${obraNome}</div>
      <table class="cover-tbl">
        <tr><td>Período</td><td>${periodo}</td></tr>
        <tr><td>Responsável</td><td>${meta.responsavel || "-"}</td></tr>
        <tr><td>Total de fotos</td><td>${fotos.length}</td></tr>
        <tr><td>Etapas</td><td>${etapasUnicas.length || "-"}</td></tr>
        <tr><td>Gerado em</td><td>${fmtDate(Date.now())}</td></tr>
      </table>
    </div>`;

  // --- Agrupamento por etapa ---
  const grupos = {};
  for (const f of fotos) {
    const k = f.etapa || "Sem etapa";
    (grupos[k] = grupos[k] || []).push(f);
  }
  const secoes = [];
  for (const etapa of Object.keys(grupos).sort()) {
    const cards = [];
    for (const f of grupos[etapa]) cards.push(await cardHtml(f));
    secoes.push(`
      <div class="secao">
        <div class="secao-titulo">${etapa} <span>(${grupos[etapa].length})</span></div>
        ${cards.join("")}
      </div>`);
  }

  const html = `
  <html><head><meta charset="utf-8"/>
  <style>
    * { font-family: -apple-system, Roboto, Arial, sans-serif; -webkit-print-color-adjust: exact; }
    body { margin: 0; color: #1B2A3A; }
    .header { display: flex; align-items: center; gap: 14px;
              background: #0B1F33; color: #fff; padding: 18px 24px; }
    .header .logo { width: 54px; height: 54px; background: #fff; border-radius: 10px; padding: 4px; }
    .header h1 { margin: 0; font-size: 20px; }
    .header .sub { margin: 3px 0 0; font-size: 11px; color: #9ecbff; }
    .accent { height: 4px; background: #2E86DE; }
    .content { padding: 20px 24px; }
    /* Capa */
    .cover { height: 100vh; display: flex; flex-direction: column; align-items: center;
             justify-content: center; text-align: center; page-break-after: always; padding: 40px; }
    .cover-logo { width: 130px; height: 130px; margin-bottom: 20px; }
    .cover-brand { font-size: 30px; font-weight: 800; color: #0B1F33; letter-spacing: 0.5px; }
    .cover-brand span { color: #F5A623; }
    .cover-title { font-size: 16px; color: #6B7B8C; margin-top: 24px; }
    .cover-obra { font-size: 26px; font-weight: 700; color: #2E86DE; margin: 6px 0 28px; }
    .cover-tbl { font-size: 13px; border-collapse: collapse; min-width: 320px; }
    .cover-tbl td { padding: 8px 14px; border-bottom: 1px solid #E2E8F0; text-align: left; }
    .cover-tbl td:first-child { color: #6B7B8C; }
    .cover-tbl td:last-child { font-weight: 600; color: #1B2A3A; }
    /* Seções por etapa */
    .secao { page-break-inside: avoid; margin-bottom: 8px; }
    .secao-titulo { background: #EAF2FB; color: #0B1F33; font-weight: 700; font-size: 14px;
                    border-left: 4px solid #2E86DE; padding: 8px 12px; border-radius: 4px; margin: 14px 0 12px; }
    .secao-titulo span { color: #6B7B8C; font-weight: 400; }
    .card { display: flex; gap: 16px; page-break-inside: avoid; margin-bottom: 16px;
            border: 1px solid #E2E8F0; border-radius: 12px; padding: 12px; }
    .foto { width: 260px; height: 195px; object-fit: cover; border-radius: 8px; }
    .missing { width:260px; height:195px; background:#eee; display:flex;
               align-items:center; justify-content:center; border-radius:8px; }
    .info { flex: 1; }
    .info h3 { margin: 0 0 4px; color: #2E86DE; font-size: 14px; }
    .legenda { margin: 0 0 8px; font-size: 13px; line-height: 1.45; }
    table { width: 100%; border-collapse: collapse; font-size: 12px; }
    td { padding: 3px 6px; border-bottom: 1px solid #F0F2F5; }
    td:first-child { color: #6B7B8C; width: 110px; }
    .footer { margin: 16px 24px; padding-top: 10px; border-top: 1px solid #E2E8F0;
              font-size: 10px; color: #9AA7B4; text-align: center; }
  </style></head>
  <body>
    ${capa}
    <div class="header">
      ${logoImg}
      <div>
        <h1>${meta.titulo || "Relatório Fotográfico de Obra"}</h1>
        <p class="sub">${obraNome} · ${fotos.length} registro(s) · Gerado em ${fmtDate(Date.now())}</p>
      </div>
    </div>
    <div class="accent"></div>
    <div class="content">
      ${secoes.join("")}
    </div>
    <div class="footer">EngDocBr — documentação fotográfica de obras</div>
  </body></html>`;

  const { uri } = await Print.printToFileAsync({ html, base64: false });

  if (await Sharing.isAvailableAsync()) {
    await Sharing.shareAsync(uri, {
      mimeType: "application/pdf",
      dialogTitle: meta.titulo || "Relatório",
      UTI: "com.adobe.pdf",
    });
  }
  return uri;
}
