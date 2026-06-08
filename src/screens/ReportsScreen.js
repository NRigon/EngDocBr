import React, { useState } from "react";
import { View, Text, ScrollView, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader } from "../components/ui";
import { colors, font, radius, spacing, shadow } from "../theme";
import { queryFotos } from "../db/database";
import { gerarRelatorioPDF } from "../services/pdfReport";
import { useApp } from "../context/AppContext";

const RELATORIOS = [
  { key: "today", icon: "today-outline", titulo: "Relatório Diário", desc: "Gera relatório com as fotos do dia selecionado." },
  { key: "week", icon: "calendar-outline", titulo: "Relatório Semanal", desc: "Gera relatório com as fotos da semana selecionada." },
  { key: "etapa", icon: "construct-outline", titulo: "Relatório por Etapa", desc: "Gera relatório de uma etapa/serviço específico." },
  { key: "month", icon: "calendar-number-outline", titulo: "Relatório por Período", desc: "Gera relatório de um período personalizado." },
  { key: "all", icon: "share-social-outline", titulo: "Relatório para Cliente", desc: "Relatório fotográfico otimizado para compartilhamento." },
];

export default function ReportsScreen() {
  const [loadingKey, setLoadingKey] = useState(null);
  const { user } = useApp();

  const gerar = async (rel) => {
    setLoadingKey(rel.key);
    try {
      const filters = {};
      if (["today", "week", "month"].includes(rel.key)) filters.period = rel.key;
      const fotos = await queryFotos(filters);
      if (fotos.length === 0) {
        Alert.alert("Sem fotos", "Não há fotos para este relatório ainda.");
        return;
      }
      await gerarRelatorioPDF(fotos, {
        titulo: rel.titulo,
        subtitulo: fotos[0]?.obra || "",
        responsavel: user?.nome || "",
      });
    } catch (e) {
      Alert.alert("Erro", e.message || "Falha ao gerar o PDF.");
    } finally {
      setLoadingKey(null);
    }
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Relatórios" />
      <ScrollView contentContainerStyle={styles.body}>
        <Text style={styles.section}>Relatórios Disponíveis</Text>
        {RELATORIOS.map((rel) => (
          <TouchableOpacity key={rel.key} style={styles.card} activeOpacity={0.85} onPress={() => gerar(rel)} disabled={!!loadingKey}>
            <View style={styles.iconWrap}>
              {loadingKey === rel.key ? (
                <ActivityIndicator color={colors.blue} />
              ) : (
                <Ionicons name={rel.icon} size={22} color={colors.blue} />
              )}
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.title}>{rel.titulo}</Text>
              <Text style={styles.desc}>{rel.desc}</Text>
            </View>
            <Ionicons name="download-outline" size={20} color={colors.textMuted} />
          </TouchableOpacity>
        ))}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5) },
  section: { fontSize: font.h2, fontWeight: "700", color: colors.navy, marginBottom: spacing(2) },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.white,
    borderRadius: radius.md, padding: spacing(2), marginBottom: spacing(1.5), ...shadow,
  },
  iconWrap: {
    width: 42, height: 42, borderRadius: radius.sm, backgroundColor: "#EAF2FB",
    justifyContent: "center", alignItems: "center", marginRight: 14,
  },
  title: { fontSize: font.body, fontWeight: "700", color: colors.text },
  desc: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
});
