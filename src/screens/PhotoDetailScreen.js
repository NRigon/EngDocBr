import React from "react";
import { View, Text, Image, ScrollView, StyleSheet, Alert, Linking } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader, Button, Card } from "../components/ui";
import { colors, font, radius, spacing } from "../theme";
import { deleteFoto } from "../db/database";
import { sharePhotoToWhatsApp } from "../services/whatsapp";
import { sharePhotos } from "../services/share";

const fmt = (ts) =>
  new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

export default function PhotoDetailScreen({ navigation, route }) {
  const { foto } = route.params;

  const dados = [
    ["Obra", foto.obra],
    ["Torre / Bloco", foto.torre || "-"],
    ["Pavimento", foto.pavimento || "-"],
    ["Ambiente", foto.ambiente || "-"],
    ["Etapa / Serviço", foto.etapa || "-"],
    ["Data", fmt(foto.createdAt)],
    ["Compartilhamento", foto.synced ? "Já enviada" : "Não enviada"],
  ];
  if (foto.lat) dados.push(["GPS", `${foto.lat.toFixed(5)}, ${foto.lng.toFixed(5)}`]);

  const excluir = () => {
    Alert.alert("Excluir foto", "Esta ação remove o registro do app. Deseja continuar?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Excluir",
        style: "destructive",
        onPress: async () => {
          await deleteFoto(foto.id);
          navigation.goBack();
        },
      },
    ]);
  };

  const compartilhar = async () => {
    try {
      await sharePhotoToWhatsApp({ uri: foto.localUri, caption: foto.legenda });
    } catch {}
  };

  const enviar = async () => {
    try {
      await sharePhotos([foto.localUri], { title: "Enviar foto da obra" });
    } catch (e) {
      Alert.alert("Erro ao compartilhar", e?.message || String(e));
    }
  };

  const abrirMapa = () => {
    if (foto.lat) Linking.openURL(`https://www.google.com/maps?q=${foto.lat},${foto.lng}`);
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Detalhe da Foto" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Image source={{ uri: foto.localUri }} style={styles.image} resizeMode="cover" />

        {foto.legenda ? (
          <Card style={{ marginTop: spacing(2) }}>
            <Text style={styles.legenda}>{foto.legenda}</Text>
          </Card>
        ) : null}

        <Card style={{ marginTop: spacing(2) }}>
          {dados.map(([k, v], i) => (
            <View key={k} style={[styles.row, i < dados.length - 1 && styles.rowBorder]}>
              <Text style={styles.key}>{k}</Text>
              <Text style={[styles.val, k === "Compartilhamento" && { color: foto.synced ? colors.green : colors.amber }]}>{v}</Text>
            </View>
          ))}
        </Card>

        <Button title="Enviar (Drive, etc.)" icon="share-social" onPress={enviar} style={{ marginTop: spacing(2.5) }} />
        <Button title="Compartilhar no WhatsApp" icon="logo-whatsapp" variant="amber" onPress={compartilhar} style={{ marginTop: spacing(1.5) }} />
        {foto.lat ? (
          <Button title="Ver no mapa" icon="location-outline" variant="outline" onPress={abrirMapa} style={{ marginTop: spacing(1.5) }} />
        ) : null}

        <Button title="Excluir foto" icon="trash-outline" onPress={excluir} style={{ marginTop: spacing(3), backgroundColor: colors.danger }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5), paddingBottom: spacing(5) },
  image: { width: "100%", height: 260, borderRadius: radius.md, backgroundColor: "#000" },
  legenda: { fontSize: font.body, color: colors.text, lineHeight: 21 },
  row: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 11 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  key: { fontSize: font.body, color: colors.textMuted },
  val: { fontSize: font.body, color: colors.text, fontWeight: "600", maxWidth: "60%", textAlign: "right" },
});
