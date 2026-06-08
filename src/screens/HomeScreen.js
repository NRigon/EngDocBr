import React, { useCallback } from "react";
import {
  View,
  Text,
  Image,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { colors, font, radius, spacing, shadow } from "../theme";
import { useApp } from "../context/AppContext";

export default function HomeScreen({ navigation }) {
  const { user, pending, refreshPending } = useApp();

  useFocusEffect(
    useCallback(() => {
      refreshPending();
    }, [refreshPending])
  );

  const menu = [
    { icon: "camera", label: "+ Nova Foto", amber: true, onPress: () => navigation.navigate("NewPhoto") },
    { icon: "images-outline", label: "Minhas Fotos", onPress: () => navigation.navigate("MyPhotos") },
    { icon: "document-text-outline", label: "Relatórios", onPress: () => navigation.navigate("Tabs", { screen: "Relatórios" }) },
    { icon: "business-outline", label: "Obras", onPress: () => navigation.navigate("Obras") },
  ];

  return (
    <View style={styles.container}>
      <View style={styles.hero}>
        <View style={styles.brandRow}>
          <View style={styles.logo}>
            <Image source={require("../../assets/brand_logo.png")} style={styles.logoImg} resizeMode="contain" />
          </View>
          <Text style={styles.brand}>
            EngDoc<Text style={{ color: colors.amber }}>Br</Text>
          </Text>
          <View style={{ flex: 1 }} />
          <Ionicons name="notifications-outline" size={22} color={colors.white} />
        </View>
        <Text style={styles.hello}>Olá, {user.nome}</Text>
        <Text style={styles.welcome}>Bem-vindo de volta!</Text>
      </View>

      <ScrollView contentContainerStyle={styles.body}>
        {menu.map((m) => (
          <TouchableOpacity
            key={m.label}
            style={[styles.item, m.amber && styles.itemAmber]}
            onPress={m.onPress}
            activeOpacity={0.85}
          >
            <Ionicons name={m.icon} size={22} color={m.amber ? colors.navy : colors.blue} />
            <Text style={[styles.itemText, m.amber && styles.itemTextAmber]}>{m.label}</Text>
            <View style={{ flex: 1 }} />
            <Ionicons name="chevron-forward" size={18} color={m.amber ? colors.navy : colors.textMuted} />
          </TouchableOpacity>
        ))}

        <TouchableOpacity style={styles.syncCard} onPress={() => navigation.navigate("Folders")} activeOpacity={0.85}>
          <Ionicons name="share-social" size={22} color={colors.blue} />
          <View style={{ marginLeft: 12, flex: 1 }}>
            <Text style={styles.itemText}>Pastas / Compartilhar</Text>
            <Text style={[styles.syncStatus, pending > 0 && { color: colors.amber }]}>
              {pending > 0 ? `${pending} foto(s) não enviada(s)` : "Tudo compartilhado"}
            </Text>
          </View>
          <Ionicons name="chevron-forward" size={18} color={colors.textMuted} />
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  hero: {
    backgroundColor: colors.navy,
    paddingTop: 48,
    paddingHorizontal: spacing(2.5),
    paddingBottom: spacing(3),
    borderBottomLeftRadius: radius.lg,
    borderBottomRightRadius: radius.lg,
  },
  brandRow: { flexDirection: "row", alignItems: "center", marginBottom: spacing(3) },
  logo: {
    width: 40, height: 40, borderRadius: 10, backgroundColor: colors.white,
    justifyContent: "center", alignItems: "center", marginRight: 10, padding: 4,
  },
  logoImg: { width: "100%", height: "100%" },
  brand: { color: colors.white, fontSize: font.h2, fontWeight: "800" },
  hello: { color: colors.white, fontSize: font.h1, fontWeight: "700" },
  welcome: { color: "#9ecbff", fontSize: font.body, marginTop: 2 },
  body: { padding: spacing(2.5), gap: spacing(1.5) },
  item: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.white,
    borderRadius: radius.md, padding: spacing(2), ...shadow,
  },
  itemAmber: { backgroundColor: colors.amber },
  itemText: { fontSize: font.body, fontWeight: "700", color: colors.text, marginLeft: 12 },
  itemTextAmber: { color: colors.navy },
  syncCard: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.white,
    borderRadius: radius.md, padding: spacing(2), ...shadow,
  },
  syncStatus: { fontSize: font.small, color: colors.green, marginTop: 2, fontWeight: "600" },
});
