import { Alert, Linking } from "react-native";
import { Camera } from "expo-camera";
import * as MediaLibrary from "expo-media-library";

// ----------------------------------------------------------------------------
// Câmera
// ----------------------------------------------------------------------------
export async function ensureCameraPermission() {
  const current = await Camera.getCameraPermissionsAsync();
  if (current.granted) return true;

  const requested = await Camera.requestCameraPermissionsAsync();
  if (requested.granted) return true;

  // Se o usuário marcou "não perguntar novamente", canAskAgain vem false.
  if (!requested.canAskAgain) {
    openSettingsAlert(
      "Permissão de câmera",
      "Para registrar fotos da obra, habilite a câmera nas configurações do app."
    );
  }
  return false;
}

// ----------------------------------------------------------------------------
// Galeria / Armazenamento (MediaLibrary)
// No Android 13+ a permissão correta é READ_MEDIA_IMAGES; em versões antigas é
// WRITE_EXTERNAL_STORAGE. O expo-media-library resolve isso automaticamente.
// Pedimos "writeOnly" pois só precisamos SALVAR, não ler toda a galeria.
// ----------------------------------------------------------------------------
export async function ensureMediaLibraryPermission() {
  const current = await MediaLibrary.getPermissionsAsync(true /* writeOnly */);
  if (current.granted) return true;

  const requested = await MediaLibrary.requestPermissionsAsync(true);
  if (requested.granted) return true;

  if (!requested.canAskAgain) {
    openSettingsAlert(
      "Permissão de armazenamento",
      "Para salvar as fotos na galeria, habilite o acesso a mídia nas configurações do app."
    );
  }
  return false;
}

// ----------------------------------------------------------------------------
// Solicita todas as permissões necessárias de uma vez (chame no boot do app).
// ----------------------------------------------------------------------------
export async function ensureAllPermissions() {
  const camera = await ensureCameraPermission();
  const media = await ensureMediaLibraryPermission();
  return { camera, media, allGranted: camera && media };
}

function openSettingsAlert(title, message) {
  Alert.alert(title, message, [
    { text: "Agora não", style: "cancel" },
    { text: "Abrir configurações", onPress: () => Linking.openSettings() },
  ]);
}
