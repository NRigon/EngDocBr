import React, { useCallback, useState } from "react";
import {
  View, Text, TextInput, FlatList, Image, TouchableOpacity, StyleSheet,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader } from "../components/ui";
import { colors, font, radius, spacing } from "../theme";
import { queryFotos } from "../db/database";

const TABS = [
  { key: "all", label: "Todas" },
  { key: "today", label: "Hoje" },
  { key: "week", label: "Esta semana" },
  { key: "month", label: "Este mês" },
];

const fmt = (ts) =>
  new Date(ts).toLocaleString("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric", hour: "2-digit", minute: "2-digit",
  });

export default function MyPhotosScreen({ navigation, route }) {
  const [tab, setTab] = useState("all");
  const [busca, setBusca] = useState("");
  const [fotos, setFotos] = useState([]);
  const presetFilters = route.params?.filters;

  const load = useCallback(async () => {
    const filters = presetFilters ? { ...presetFilters } : {};
    if (tab !== "all") filters.period = tab;
    if (busca) filters.palavra = busca;
    setFotos(await queryFotos(filters));
  }, [tab, busca, presetFilters]);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const renderItem = ({ item }) => (
    <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={() => navigation.navigate("PhotoDetail", { foto: item })}>
      <Image source={{ uri: item.localUri }} style={styles.thumb} />
      <View style={styles.info}>
        <Text style={styles.etapa} numberOfLines={1}>{item.etapa || "Registro"}</Text>
        <Text style={styles.legenda} numberOfLines={2}>{item.legenda}</Text>
        <View style={styles.metaRow}>
          <Text style={styles.meta}>{fmt(item.createdAt)}</Text>
          <Text style={styles.meta}>{item.pavimento || ""}</Text>
        </View>
      </View>
      <View style={styles.statusDot}>
        <Ionicons
          name={item.synced ? "checkmark-done-circle" : "share-social-outline"}
          size={16}
          color={item.synced ? colors.green : colors.amber}
        />
      </View>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Minhas Fotos"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={() => navigation.navigate("Tabs", { screen: "Buscar" })}>
            <Ionicons name="filter" size={22} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <View style={styles.searchWrap}>
        <Ionicons name="search" size={18} color={colors.textMuted} />
        <TextInput
          style={styles.search}
          placeholder="Buscar legenda ou serviço"
          placeholderTextColor={colors.textMuted}
          value={busca}
          onChangeText={setBusca}
        />
      </View>

      <View style={styles.tabs}>
        {TABS.map((t) => (
          <TouchableOpacity key={t.key} onPress={() => setTab(t.key)} style={[styles.tab, tab === t.key && styles.tabActive]}>
            <Text style={[styles.tabText, tab === t.key && styles.tabTextActive]}>{t.label}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={fotos}
        keyExtractor={(it) => String(it.id)}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="images-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Nenhuma foto encontrada.</Text>
          </View>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  searchWrap: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.white,
    margin: spacing(2), marginBottom: spacing(1), borderRadius: radius.md,
    paddingHorizontal: 12, borderWidth: 1, borderColor: colors.border,
  },
  search: { flex: 1, paddingVertical: 10, marginLeft: 8, color: colors.text, fontSize: font.body },
  tabs: { flexDirection: "row", paddingHorizontal: spacing(2), gap: 8, marginBottom: spacing(1) },
  tab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  tabActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  tabText: { fontSize: font.small, color: colors.textMuted, fontWeight: "600" },
  tabTextActive: { color: colors.white },
  list: { padding: spacing(2), paddingTop: spacing(1) },
  card: {
    flexDirection: "row", backgroundColor: colors.white, borderRadius: radius.md,
    padding: 10, marginBottom: spacing(1.5), alignItems: "center",
  },
  thumb: { width: 64, height: 64, borderRadius: radius.sm, backgroundColor: "#000" },
  info: { flex: 1, marginLeft: 12 },
  etapa: { fontSize: font.body, fontWeight: "700", color: colors.text },
  legenda: { fontSize: font.small, color: colors.textMuted, marginTop: 2 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  meta: { fontSize: font.tiny, color: colors.textMuted },
  statusDot: { paddingLeft: 8 },
  empty: { alignItems: "center", marginTop: spacing(8) },
  emptyText: { color: colors.textMuted, marginTop: 12, fontSize: font.body },
});
