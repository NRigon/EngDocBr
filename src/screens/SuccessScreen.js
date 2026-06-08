import React from "react";
import { View, Text, StyleSheet, ScrollView, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { Button, Card } from "../components/ui";
import { colors, font, radius, spacing } from "../theme";
import { sharePhotoToWhatsApp } from "../services/whatsapp";
import { sharePhotos } from "../services/share";

export default function SuccessScreen({ navigation, route }) {
  const { form, photo, fileName, folderPath, error } = route.params;

  const shareWhats = async () => {
    try {
      await sharePhotoToWhatsApp({ uri: photo.uri, caption: form.legenda });
    } catch {}
  };

  const shareDrive = async () => {
    try {
      await sharePhotos([photo.uri], { title: "Enviar foto da obra" });
    } catch (e) {
      Alert.alert("Erro ao compartilhar", e?.message || String(e));
    }
  };

  const goHome = () => navigation.reset({ index: 0, routes: [{ name: "Tabs" }] });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.iconWrap}>
          <Ionicons name="checkmark-circle" size={88} color={colors.green} />
        </View>
        <Text style={styles.title}>Foto salva no dispositivo!</Text>
        <Text style={styles.subtitle}>
          Organizada na pasta da obra. Envie ao Drive quando quiser, na tela Pastas.
        </Text>

        <Card style={{ marginTop: spacing(3), width: "100%" }}>
          <Text style={styles.label}>Arquivo</Text>
          <Text style={styles.value}>{fileName}</Text>
          {folderPath ? (
            <>
              <Text style={[styles.label, { marginTop: spacing(1.5) }]}>Pasta</Text>
              <Text style={styles.value}>{folderPath}</Text>
            </>
          ) : null}
          <Text style={[styles.label, { marginTop: spacing(1.5) }]}>Status</Text>
          <Text style={[styles.value, { color: error ? colors.danger : colors.green }]}>
            {error ? "Salva com aviso (verifique)" : "Salva e organizada em pasta"}
          </Text>
        </Card>

        <Button title="Enviar agora (Drive, etc.)" icon="share-social" onPress={shareDrive} style={{ marginTop: spacing(3), width: "100%" }} />
        <Button title="Compartilhar no WhatsApp" icon="logo-whatsapp" variant="amber" onPress={shareWhats} style={{ marginTop: spacing(1.5), width: "100%" }} />
        <Button title="Ver Pastas" variant="outline" onPress={() => navigation.replace("Folders")} style={{ marginTop: spacing(1.5), width: "100%" }} />
        <Button title="Nova Foto" variant="outline" onPress={() => navigation.replace("NewPhoto")} style={{ marginTop: spacing(1.5), width: "100%" }} />
        <Button title="Início" variant="outline" onPress={goHome} style={{ marginTop: spacing(1.5), width: "100%", borderColor: colors.border }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(3), alignItems: "center", paddingTop: spacing(6) },
  iconWrap: { marginBottom: spacing(2) },
  title: { fontSize: font.h1, fontWeight: "700", color: colors.navy, textAlign: "center" },
  subtitle: { fontSize: font.small, color: colors.textMuted, marginTop: 6, textAlign: "center", paddingHorizontal: spacing(2) },
  label: { fontSize: font.tiny, color: colors.textMuted, textTransform: "uppercase", letterSpacing: 0.5 },
  value: { fontSize: font.body, color: colors.text, fontWeight: "600", marginTop: 2 },
});
