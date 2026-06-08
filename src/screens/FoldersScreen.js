import React, { useCallback, useState } from "react";
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet, ActivityIndicator, Alert,
} from "react-native";
import { useFocusEffect } from "@react-navigation/native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader } from "../components/ui";
import { colors, font, radius, spacing, shadow } from "../theme";
import { listFolders, getFotosOfFolder, markFotosShared } from "../db/database";
import { sharePhotos } from "../services/share";
import { useApp } from "../context/AppContext";

const keyOf = (obra, dia) => `${obra}|||${dia}`;

const fmtDia = (dia) => {
  // dia = "AAAA-MM-DD" -> "DD/MM/AAAA"
  const [a, m, d] = dia.split("-");
  return `${d}/${m}/${a}`;
};

export default function FoldersScreen({ navigation }) {
  const { refreshPending } = useApp();
  const [pastas, setPastas] = useState([]);
  const [sel, setSel] = useState({}); // key -> true
  const [loading, setLoading] = useState(true);
  const [sharing, setSharing] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const rows = await listFolders();
    setPastas(rows);
    // Remove da seleção pastas que não existem mais.
    setSel((prev) => {
      const valid = new Set(rows.map((r) => keyOf(r.obra, r.dia)));
      const next = {};
      for (const k of Object.keys(prev)) if (prev[k] && valid.has(k)) next[k] = true;
      return next;
    });
    setLoading(false);
  }, []);

  useFocusEffect(useCallback(() => { load(); }, [load]));

  const toggle = (obra, dia) => {
    const k = keyOf(obra, dia);
    setSel((prev) => ({ ...prev, [k]: !prev[k] }));
  };

  const selecionadas = pastas.filter((p) => sel[keyOf(p.obra, p.dia)]);
  const totalFotosSel = selecionadas.reduce((acc, p) => acc + p.total, 0);

  const compartilhar = async () => {
    if (sharing || selecionadas.length === 0) return;
    setSharing(true);
    try {
      // Junta as fotos de todas as pastas selecionadas.
      const fotos = [];
      for (const p of selecionadas) {
        const list = await getFotosOfFolder(p.obra, p.dia);
        fotos.push(...list);
      }
      const uris = fotos.map((f) => f.localUri).filter(Boolean);
      if (uris.length === 0) {
        Alert.alert("Compartilhar", "Nenhuma foto encontrada nas pastas selecionadas.");
        return;
      }
      const ok = await sharePhotos(uris, {
        title: `Fotos da obra (${uris.length})`,
      });
      if (ok) {
        await markFotosShared(fotos.map((f) => f.id));
        await refreshPending();
        await load();
        setSel({});
      }
    } catch (e) {
      Alert.alert("Erro", e?.message || "Falha ao compartilhar.");
    } finally {
      setSharing(false);
    }
  };

  const renderItem = ({ item }) => {
    const k = keyOf(item.obra, item.dia);
    const checked = !!sel[k];
    const pendentes = item.total - item.compartilhadas;
    return (
      <TouchableOpacity
        style={[styles.card, checked && styles.cardChecked]}
        activeOpacity={0.8}
        onPress={() => toggle(item.obra, item.dia)}
      >
        <Ionicons name="folder" size={30} color={checked ? colors.navy : colors.amber} />
        <View style={styles.info}>
          <Text style={styles.obra} numberOfLines={1}>{item.obra}</Text>
          <Text style={styles.dia}>{fmtDia(item.dia)}</Text>
          <View style={styles.metaRow}>
            <Text style={styles.meta}>{item.total} foto(s)</Text>
            <Text style={[styles.meta, pendentes > 0 ? styles.metaPend : styles.metaOk]}>
              {pendentes > 0 ? `${pendentes} não enviada(s)` : "tudo enviado"}
            </Text>
          </View>
        </View>
        <Ionicons
          name={checked ? "checkbox" : "square-outline"}
          size={24}
          color={checked ? colors.blue : colors.textMuted}
        />
      </TouchableOpacity>
    );
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Pastas" onBack={() => navigation.goBack()} />

      <Text style={styles.hint}>
        Selecione uma ou mais pastas e toque em Compartilhar para enviar ao Drive,
        WhatsApp ou outro app.
      </Text>

      {loading ? (
        <View style={styles.empty}>
          <ActivityIndicator color={colors.navy} />
        </View>
      ) : (
        <FlatList
          data={pastas}
          keyExtractor={(it) => keyOf(it.obra, it.dia)}
          renderItem={renderItem}
          contentContainerStyle={styles.list}
          ListEmptyComponent={
            <View style={styles.empty}>
              <Ionicons name="folder-open-outline" size={48} color={colors.textMuted} />
              <Text style={styles.emptyText}>Nenhuma pasta ainda. Tire fotos para começar.</Text>
            </View>
          }
        />
      )}

      <View style={styles.footer}>
        <TouchableOpacity
          style={[styles.shareBtn, (selecionadas.length === 0 || sharing) && styles.shareBtnOff]}
          onPress={compartilhar}
          disabled={selecionadas.length === 0 || sharing}
          activeOpacity={0.85}
        >
          {sharing ? (
            <ActivityIndicator color={colors.white} />
          ) : (
            <>
              <Ionicons name="share-social" size={20} color={colors.white} />
              <Text style={styles.shareText}>
                {selecionadas.length === 0
                  ? "Compartilhar"
                  : `Compartilhar ${totalFotosSel} foto(s)`}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  hint: { color: colors.textMuted, fontSize: font.small, paddingHorizontal: spacing(2.5), paddingTop: spacing(1.5) },
  list: { padding: spacing(2), paddingTop: spacing(1.5) },
  card: {
    flexDirection: "row", alignItems: "center", backgroundColor: colors.white,
    borderRadius: radius.md, padding: spacing(1.75), marginBottom: spacing(1.5),
    borderWidth: 1.5, borderColor: "transparent", ...shadow,
  },
  cardChecked: { borderColor: colors.blue },
  info: { flex: 1, marginLeft: 12 },
  obra: { fontSize: font.body, fontWeight: "700", color: colors.text },
  dia: { fontSize: font.small, color: colors.textMuted, marginTop: 1 },
  metaRow: { flexDirection: "row", justifyContent: "space-between", marginTop: 4 },
  meta: { fontSize: font.tiny, color: colors.textMuted },
  metaPend: { color: colors.amber, fontWeight: "700" },
  metaOk: { color: colors.green, fontWeight: "700" },
  empty: { alignItems: "center", marginTop: spacing(8), paddingHorizontal: spacing(3) },
  emptyText: { color: colors.textMuted, marginTop: 12, fontSize: font.body, textAlign: "center" },
  footer: { padding: spacing(2), borderTopWidth: 1, borderTopColor: colors.border, backgroundColor: colors.bg },
  shareBtn: {
    flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 10,
    backgroundColor: colors.navy, borderRadius: radius.md, paddingVertical: 15,
  },
  shareBtnOff: { opacity: 0.5 },
  shareText: { color: colors.white, fontWeight: "700", fontSize: font.body },
});
