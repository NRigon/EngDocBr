import React, { useCallback, useState } from "react";
import { View, Text, FlatList, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader } from "../components/ui";
import { colors, font, radius, spacing, shadow } from "../theme";
import { useApp } from "../context/AppContext";
import { countFotosByObra } from "../db/database";

const STATUS_COR = {
  Ativa: colors.green,
  "Concluída": colors.blue,
  Paralisada: colors.amber,
};
const FILTROS = ["Todas", "Ativa", "Concluída", "Paralisada"];

export default function ManageObrasScreen({ navigation }) {
  const { obras, removeObra } = useApp();
  const [counts, setCounts] = useState({});
  const [filtro, setFiltro] = useState("Todas");

  const loadCounts = useCallback(async () => {
    const map = {};
    for (const o of obras) map[o.nome] = await countFotosByObra(o.nome);
    setCounts(map);
  }, [obras]);

  useFocusEffect(useCallback(() => { loadCounts(); }, [loadCounts]));

  const lista = filtro === "Todas" ? obras : obras.filter((o) => o.status === filtro);

  const excluir = (obra) => {
    const n = counts[obra.nome] || 0;
    Alert.alert(
      "Excluir obra",
      n > 0
        ? `A obra "${obra.nome}" tem ${n} foto(s). As fotos não serão apagadas, mas a obra sairá da lista. Continuar?`
        : `Excluir a obra "${obra.nome}"?`,
      [
        { text: "Cancelar", style: "cancel" },
        { text: "Excluir", style: "destructive", onPress: () => removeObra(obra.nome) },
      ]
    );
  };

  const renderItem = ({ item }) => (
    <TouchableOpacity
      style={styles.card}
      activeOpacity={0.8}
      onPress={() => navigation.navigate("ObraForm", { obra: item })}
    >
      <Ionicons name="business" size={22} color={colors.blue} />
      <View style={{ flex: 1, marginLeft: 12 }}>
        <Text style={styles.nome}>{item.nome}</Text>
        <Text style={styles.sub}>
          {(counts[item.nome] ?? 0)} foto(s) · {item.torres.length} torre(s) · {item.pavimentos.length} pav.
        </Text>
      </View>
      <View style={[styles.badge, { backgroundColor: (STATUS_COR[item.status] || colors.textMuted) + "22" }]}>
        <View style={[styles.dot, { backgroundColor: STATUS_COR[item.status] || colors.textMuted }]} />
        <Text style={[styles.badgeText, { color: STATUS_COR[item.status] || colors.textMuted }]}>{item.status}</Text>
      </View>
      <TouchableOpacity onPress={() => excluir(item)} hitSlop={8} style={styles.trash}>
        <Ionicons name="trash-outline" size={20} color={colors.danger} />
      </TouchableOpacity>
    </TouchableOpacity>
  );

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Obras"
        onBack={() => navigation.goBack()}
        right={
          <TouchableOpacity onPress={() => navigation.navigate("ObraForm")}>
            <Ionicons name="add" size={26} color={colors.white} />
          </TouchableOpacity>
        }
      />

      <View style={styles.filtros}>
        {FILTROS.map((f) => (
          <TouchableOpacity key={f} onPress={() => setFiltro(f)} style={[styles.fTab, filtro === f && styles.fTabActive]}>
            <Text style={[styles.fText, filtro === f && styles.fTextActive]}>{f}</Text>
          </TouchableOpacity>
        ))}
      </View>

      <FlatList
        data={lista}
        keyExtractor={(it) => it.nome}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ListEmptyComponent={
          <View style={styles.emptyBox}>
            <Ionicons name="business-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyText}>Nenhuma obra {filtro !== "Todas" ? `(${filtro.toLowerCase()})` : "cadastrada"}.</Text>
          </View>
        }
      />

      <TouchableOpacity style={styles.fab} onPress={() => navigation.navigate("ObraForm")} activeOpacity={0.85}>
        <Ionicons name="add" size={28} color={colors.white} />
        <Text style={styles.fabText}>Nova obra</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  filtros: { flexDirection: "row", flexWrap: "wrap", gap: 8, padding: spacing(2) },
  fTab: { paddingHorizontal: 14, paddingVertical: 7, borderRadius: radius.pill, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border },
  fTabActive: { backgroundColor: colors.navy, borderColor: colors.navy },
  fText: { fontSize: font.small, color: colors.textMuted, fontWeight: "600" },
  fTextActive: { color: colors.white },
  list: { paddingHorizontal: spacing(2), paddingBottom: 100 },
  card: { flexDirection: "row", alignItems: "center", backgroundColor: colors.white, borderRadius: radius.md, padding: spacing(2), marginBottom: spacing(1.5), ...shadow },
  nome: { fontSize: font.body, fontWeight: "700", color: colors.text },
  sub: { fontSize: font.tiny, color: colors.textMuted, marginTop: 2 },
  badge: { flexDirection: "row", alignItems: "center", gap: 5, paddingHorizontal: 8, paddingVertical: 4, borderRadius: radius.pill, marginRight: 6 },
  dot: { width: 7, height: 7, borderRadius: 4 },
  badgeText: { fontSize: font.tiny, fontWeight: "700" },
  trash: { padding: 6 },
  emptyBox: { alignItems: "center", marginTop: spacing(8) },
  emptyText: { color: colors.textMuted, marginTop: 12, fontSize: font.body },
  fab: {
    position: "absolute", right: spacing(2.5), bottom: spacing(3), flexDirection: "row", alignItems: "center", gap: 8,
    backgroundColor: colors.blue, paddingHorizontal: 18, paddingVertical: 14, borderRadius: radius.pill, ...shadow,
  },
  fabText: { color: colors.white, fontWeight: "700", fontSize: font.body },
});
