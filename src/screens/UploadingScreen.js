import React, { useEffect, useRef, useState } from "react";
import { View, Text, StyleSheet, Animated } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import * as MediaLibrary from "expo-media-library";
import { colors, font, radius, spacing } from "../theme";
import { ensureMediaLibraryPermission } from "../utils/permissions";
import { getCurrentCoords } from "../services/location";
import { insertFoto } from "../db/database";
import { storePhoto, folderLabel } from "../services/photoStorage";
import { useApp } from "../context/AppContext";

export default function UploadingScreen({ navigation, route }) {
  const { form, photo } = route.params;
  const { refreshPending } = useApp();
  const [statusText, setStatusText] = useState("Salvando no dispositivo...");
  const [progress, setProgress] = useState(0.2);
  const [pathLabel, setPathLabel] = useState("");
  const progressAnim = useRef(new Animated.Value(0.2)).current;

  const animateTo = (v, text) => {
    setProgress(v);
    if (text) setStatusText(text);
    Animated.timing(progressAnim, { toValue: v, duration: 400, useNativeDriver: false }).start();
  };

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const now = Date.now();
      const stamp = new Date(now).toISOString().replace(/[:.]/g, "-").slice(0, 19);
      const fileName = `${stamp}.jpg`;
      const folderPath = folderLabel(form.obra, now);
      setPathLabel(folderPath);

      try {
        // 1) Galeria
        const okMedia = await ensureMediaLibraryPermission();
        if (okMedia) {
          try {
            const asset = await MediaLibrary.createAssetAsync(photo.uri);
            const album = await MediaLibrary.getAlbumAsync("ObraFoto");
            if (album) await MediaLibrary.addAssetsToAlbumAsync([asset], album, false);
            else await MediaLibrary.createAlbumAsync("ObraFoto", asset, false);
          } catch {}
        }
        if (cancelled) return;
        animateTo(0.45, "Organizando na pasta da obra...");

        // 2) Copia a foto para a pasta estruturada (Obra/Data).
        const storedUri = await storePhoto(photo.uri, form.obra, now, fileName);
        if (cancelled) return;
        animateTo(0.65, "Obtendo localização...");

        // 3) Geolocalização (best effort)
        const coords = await getCurrentCoords();
        if (cancelled) return;
        animateTo(0.85, "Registrando dados...");

        // 4) Banco local (offline-first)
        const fotoRecord = {
          ...form,
          localUri: storedUri,
          fileName,
          lat: coords?.lat ?? null,
          lng: coords?.lng ?? null,
          createdAt: now,
        };
        await insertFoto(fotoRecord);
        if (cancelled) return;

        await refreshPending();
        animateTo(1, "Concluído!");

        setTimeout(() => {
          if (!cancelled) {
            navigation.replace("Success", {
              form,
              photo: { uri: storedUri },
              fileName,
              folderPath,
            });
          }
        }, 450);
      } catch (e) {
        if (!cancelled) {
          navigation.replace("Success", { form, photo, fileName, folderPath, error: e.message });
        }
      }
    })();
    return () => { cancelled = true; };
  }, []);

  const widthInterpolated = progressAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  return (
    <View style={styles.container}>
      <View style={styles.cloudWrap}>
        <Ionicons name="save-outline" size={96} color={colors.blue} />
      </View>
      <Text style={styles.title}>Salvando foto{"\n"}no dispositivo</Text>

      <View style={styles.barTrack}>
        <Animated.View style={[styles.barFill, { width: widthInterpolated }]} />
      </View>
      <Text style={styles.pct}>{Math.round(progress * 100)}%</Text>
      <Text style={styles.status}>{statusText}</Text>

      {pathLabel ? <Text style={styles.path}>{pathLabel}</Text> : null}

      <View style={styles.offlineNote}>
        <Ionicons name="checkmark-circle" size={16} color={colors.green} />
        <Text style={styles.offlineText}>
          As fotos ficam organizadas em pastas. Você as envia ao Drive pela tela Pastas.
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg, alignItems: "center", justifyContent: "center", padding: spacing(3) },
  cloudWrap: { marginBottom: spacing(3) },
  title: { fontSize: font.h2, fontWeight: "700", color: colors.navy, textAlign: "center", marginBottom: spacing(3) },
  barTrack: { width: "80%", height: 8, borderRadius: 4, backgroundColor: colors.border, overflow: "hidden" },
  barFill: { height: 8, borderRadius: 4, backgroundColor: colors.blue },
  pct: { color: colors.textMuted, marginTop: 8, fontSize: font.small },
  status: { color: colors.text, marginTop: spacing(2), fontSize: font.body, fontWeight: "600" },
  path: { color: colors.textMuted, marginTop: spacing(1), fontSize: font.tiny, textAlign: "center", paddingHorizontal: 20 },
  offlineNote: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.greenSoft,
    padding: 12, borderRadius: radius.sm, marginTop: spacing(3), maxWidth: "90%",
  },
  offlineText: { color: colors.text, fontSize: font.small, marginLeft: 8, flex: 1 },
});
