import React from "react";
import { View, Text, Image, ScrollView, TouchableOpacity, StyleSheet } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, font, radius, spacing, shadow } from "../theme";
import { useApp } from "../context/AppContext";

export default function ProfileScreen({ navigation }) {
  const { user, pending } = useApp();

  const itens = [
    { icon: "person-outline", label: "Minha Conta" },
    { icon: "business-outline", label: "Obras Autorizadas", onPress: () => navigation.navigate("Obras") },
    {
      icon: "share-social-outline",
      label: "Pastas / Compartilhar",
      right: pending > 0 ? `${pending} não enviada(s)` : "Tudo enviado",
      rightColor: pending > 0 ? colors.amber : colors.green,
      onPress: () => navigation.navigate("Folders"),
    },
    { icon: "people-outline", label: "Equipe" },
    { icon: "settings-outline", label: "Configurações" },
    { icon: "help-circle-outline", label: "Ajuda e Suporte" },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        {user?.foto ? (
          <Image source={{ uri: user.foto }} style={styles.avatar} />
        ) : (
          <View style={styles.avatar}>
            <Ionicons name="person" size={42} color={colors.white} />
          </View>
        )}
        <Text style={styles.name}>{user?.nome || "Engenheiro(a)"}</Text>
        <Text style={styles.email}>{user?.email || "Modo offline"}</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        <View style={styles.card}>
          {itens.map((it, idx) => (
            <TouchableOpacity
              key={it.label}
              style={[styles.row, idx < itens.length - 1 && styles.rowBorder]}
              activeOpacity={0.7}
              onPress={it.onPress}
            >
              <Ionicons name={it.icon} size={22} color={colors.navy} />
              <Text style={styles.rowLabel}>{it.label}</Text>
              <View style={{ flex: 1 }} />
              {it.right ? <Text style={[styles.right, { color: it.rightColor }]}>{it.right}</Text> : null}
              <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
            </TouchableOpacity>
          ))}
        </View>

        <View style={[styles.infoCard]}>
          <Ionicons name="folder-outline" size={20} color={colors.blue} />
          <Text style={styles.infoText}>
            As fotos ficam organizadas em pastas por obra e data. Use “Pastas / Compartilhar”
            para selecionar pastas e enviá-las ao Google Drive, WhatsApp ou outro app.
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  hero: {
    backgroundColor: colors.navy, alignItems: "center",
    paddingTop: 56, paddingBottom: spacing(3),
    borderBottomLeftRadius: radius.lg, borderBottomRightRadius: radius.lg,
  },
  avatar: {
    width: 84, height: 84, borderRadius: 42, backgroundColor: colors.blue,
    justifyContent: "center", alignItems: "center", marginBottom: 12,
  },
  name: { color: colors.white, fontSize: font.h2, fontWeight: "700" },
  email: { color: "#9ecbff", fontSize: font.small, marginTop: 2 },
  body: { padding: spacing(2.5) },
  card: { backgroundColor: colors.white, borderRadius: radius.md, ...shadow, paddingHorizontal: spacing(2) },
  row: { flexDirection: "row", alignItems: "center", paddingVertical: 15 },
  rowBorder: { borderBottomWidth: 1, borderBottomColor: colors.border },
  rowLabel: { fontSize: font.body, color: colors.text, marginLeft: 12, fontWeight: "500" },
  right: { fontSize: font.small, marginRight: 8, fontWeight: "600" },
  infoCard: {
    flexDirection: "row", alignItems: "flex-start", gap: 10,
    backgroundColor: colors.greenSoft, borderRadius: radius.md,
    padding: spacing(2), marginTop: spacing(2),
  },
  infoText: { flex: 1, color: colors.text, fontSize: font.small, lineHeight: 19 },
});
