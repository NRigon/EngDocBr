import { Linking, Platform } from "react-native";
import * as Sharing from "expo-sharing";
import * as Clipboard from "expo-clipboard";
import { WHATSAPP_DEFAULT_PHONE } from "../config";

// ----------------------------------------------------------------------------
// LIMITAÇÃO TÉCNICA (importante):
// O Android NÃO permite, via Share Intent, anexar a IMAGEM e preencher o TEXTO
// para o WhatsApp ao mesmo tempo. São dois caminhos mutuamente exclusivos:
//
//   A) Compartilhar a imagem (expo-sharing -> ACTION_SEND com a foto).
//      O WhatsApp abre com a foto anexada; o campo de legenda fica vazio.
//
//   B) Abrir o WhatsApp com texto pré-preenchido (deep link wa.me / whatsapp://).
//      O texto vem pronto, mas sem imagem.
//
// Solução prática usada aqui: copiamos a legenda para a área de transferência
// ANTES de compartilhar a imagem, para o usuário apenas COLAR (segurar + Colar)
// no campo de legenda do WhatsApp. É a melhor experiência possível sem a
// API Oficial do WhatsApp Business (paga).
// ----------------------------------------------------------------------------

// Caminho A (recomendado): compartilha a foto + legenda na área de transferência.
export async function sharePhotoToWhatsApp({ uri, caption }) {
  if (caption) {
    await Clipboard.setStringAsync(caption);
  }

  const available = await Sharing.isAvailableAsync();
  if (!available) {
    throw new Error("Compartilhamento não disponível neste dispositivo.");
  }

  // dialogTitle/UTI ajudam o seletor; o usuário escolhe o WhatsApp e o grupo.
  await Sharing.shareAsync(uri, {
    mimeType: "image/jpeg",
    dialogTitle: "Enviar foto da obra",
    UTI: "public.jpeg",
  });

  return { captionCopied: !!caption };
}

// Caminho B (alternativo): abre conversa do WhatsApp só com texto (sem imagem).
export async function openWhatsAppWithText({ caption, phone = WHATSAPP_DEFAULT_PHONE }) {
  const text = encodeURIComponent(caption || "");
  const url = phone
    ? `whatsapp://send?phone=${phone}&text=${text}`
    : `whatsapp://send?text=${text}`;

  const fallback = phone
    ? `https://wa.me/${phone}?text=${text}`
    : `https://wa.me/?text=${text}`;

  const can = await Linking.canOpenURL(url);
  await Linking.openURL(can ? url : fallback);
}
