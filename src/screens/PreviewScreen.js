import React from "react";
import { View, Text, Image, ScrollView, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader, Button, Card } from "../components/ui";
import { colors, font, radius, spacing } from "../theme";

export default function PreviewScreen({ navigation, route }) {
  const { form, photo } = route.params;

  const resumo = [
    ["Obra", form.obra],
    ["Torre / Bloco", form.torre],
    ["Pavimento", form.pavimento],
    ["Local", form.ambiente || "-"],
    ["Serviço", form.etapa],
  ];

  return (
    <View style={styles.container}>
      <ScreenHeader title="Prévia da Foto" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body}>
        <Image source={{ uri: photo.uri }} style={styles.image} resizeMode="cover" />

        <Card style={{ marginTop: spacing(2) }}>
          <View style={styles.checkRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.green} />
            <Text style={styles.checkText}>Orientação horizontal</Text>
          </View>
          <View style={styles.checkRow}>
            <Ionicons name="checkmark-circle" size={20} color={colors.green} />
            <Text style={styles.checkText}>Resolução adequada</Text>
          </View>
        </Card>

        <Text style={styles.section}>Resumo dos Dados</Text>
        <Card>
          {resumo.map(([k, v], i) => (
            <View key={k} style={[styles.dataRow, i < resumo.length - 1 && styles.dataBorder]}>
              <Text style={styles.dataKey}>{k}</Text>
              <Text style={styles.dataVal}>{v}</Text>
            </View>
          ))}
        </Card>

        <View style={styles.actions}>
          <Button title="Retirar" variant="outline" icon="refresh" onPress={() => navigation.goBack()} style={{ flex: 1 }} />
          <View style={{ width: 12 }} />
          <Button title="Usar Foto" icon="checkmark" onPress={() => navigation.replace("Uploading", { form, photo })} style={{ flex: 1 }} />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5), paddingBottom: spacing(4) },
  image: { width: "100%", height: 220, borderRadius: radius.md, backgroundColor: "#000" },
  checkRow: { flexDirection: "row", alignItems: "center", paddingVertical: 6 },
  checkText: { fontSize: font.body, color: colors.text, marginLeft: 10 },
  section: { fontSize: font.h2, fontWeight: "700", color: colors.navy, marginVertical: spacing(2) },
  dataRow: { flexDirection: "row", justifyContent: "space-between", paddingVertical: 11 },
  dataBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  dataKey: { fontSize: font.body, color: colors.textMuted },
  dataVal: { fontSize: font.body, color: colors.text, fontWeight: "600", maxWidth: "60%", textAlign: "right" },
  actions: { flexDirection: "row", marginTop: spacing(3) },
});
