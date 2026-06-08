import React, { useCallback, useRef, useState } from "react";
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from "react-native";
import { CameraView, useCameraPermissions } from "expo-camera";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import * as ScreenOrientation from "expo-screen-orientation";
import { colors, font } from "../theme";

export default function CameraScreen({ navigation, route }) {
  const { form } = route.params;
  const cameraRef = useRef(null);
  const [permission, requestPermission] = useCameraPermissions();
  const [facing, setFacing] = useState("back");
  const [capturing, setCapturing] = useState(false);

  // Trava em paisagem só nesta tela; volta a retrato ao sair.
  useFocusEffect(
    useCallback(() => {
      ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE).catch(() => {});
      return () => {
        ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP).catch(() => {});
      };
    }, [])
  );

  const takePicture = async () => {
    if (!cameraRef.current || capturing) return;
    try {
      setCapturing(true);
      const photo = await cameraRef.current.takePictureAsync({ quality: 0.9, exif: true });
      navigation.navigate("Preview", { form, photo });
    } catch (e) {
      console.warn("Erro ao capturar:", e);
    } finally {
      setCapturing(false);
    }
  };

  if (!permission) {
    return <View style={styles.center}><ActivityIndicator color="#fff" /></View>;
  }
  if (!permission.granted) {
    return (
      <View style={styles.center}>
        <Text style={styles.msg}>Precisamos da câmera para registrar as fotos da obra.</Text>
        <TouchableOpacity style={styles.permBtn} onPress={requestPermission}>
          <Text style={styles.permBtnText}>Permitir câmera</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <CameraView ref={cameraRef} style={StyleSheet.absoluteFill} facing={facing} />

      {/* topo */}
      <View style={styles.topBar}>
        <TouchableOpacity onPress={() => navigation.goBack()} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color="#fff" />
        </TouchableOpacity>
        <Text style={styles.topTitle}>Capturar Foto</Text>
        <View style={{ width: 24 }} />
      </View>

      <View style={styles.hint}>
        <Text style={styles.hintText}>A foto será capturada apenas no modo horizontal</Text>
      </View>

      {/* controles laterais (paisagem) */}
      <View style={styles.controls}>
        <TouchableOpacity style={styles.sideBtn}>
          <Ionicons name="images-outline" size={24} color="#fff" />
          <Text style={styles.sideLabel}>Galeria</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.shutter} onPress={takePicture} disabled={capturing}>
          {capturing ? <ActivityIndicator color={colors.navy} /> : <View style={styles.shutterInner} />}
        </TouchableOpacity>

        <TouchableOpacity style={styles.sideBtn} onPress={() => setFacing((f) => (f === "back" ? "front" : "back"))}>
          <Ionicons name="sync-outline" size={24} color="#fff" />
          <Text style={styles.sideLabel}>Inverter</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#000" },
  center: { flex: 1, backgroundColor: colors.navy, alignItems: "center", justifyContent: "center", padding: 24 },
  msg: { color: "#fff", fontSize: 16, textAlign: "center", marginBottom: 16 },
  permBtn: { backgroundColor: colors.blue, paddingHorizontal: 24, paddingVertical: 12, borderRadius: 8 },
  permBtnText: { color: "#fff", fontWeight: "600" },
  topBar: {
    position: "absolute", top: 0, left: 0, right: 0, paddingTop: 16, paddingHorizontal: 16,
    paddingBottom: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between",
    backgroundColor: "rgba(11,31,51,0.6)",
  },
  topTitle: { color: "#fff", fontSize: font.h2, fontWeight: "700" },
  hint: {
    position: "absolute", bottom: 24, left: 24, backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 14, paddingVertical: 8, borderRadius: 8,
  },
  hintText: { color: "#fff", fontSize: font.small },
  controls: {
    position: "absolute", right: 0, top: 0, bottom: 0, width: 120,
    backgroundColor: "rgba(0,0,0,0.35)", alignItems: "center", justifyContent: "space-around", paddingVertical: 24,
  },
  sideBtn: { alignItems: "center" },
  sideLabel: { color: "#fff", fontSize: font.tiny, marginTop: 4 },
  shutter: {
    width: 74, height: 74, borderRadius: 37, backgroundColor: "#fff",
    alignItems: "center", justifyContent: "center", borderWidth: 4, borderColor: "rgba(255,255,255,0.5)",
  },
  shutterInner: { width: 58, height: 58, borderRadius: 29, backgroundColor: "#fff" },
});
