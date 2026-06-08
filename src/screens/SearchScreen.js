import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, TouchableOpacity, StyleSheet } from "react-native";
import { ScreenHeader, Button } from "../components/ui";
import Select from "../components/Select";
import { colors, font, radius, spacing } from "../theme";
import { useApp } from "../context/AppContext";
import { TORRES, PAVIMENTOS, ETAPAS } from "../config";

// Converte "dd/mm/aaaa" em timestamp; retorna null se inválido.
function parseBR(str, endOfDay = false) {
  const m = /^(\d{2})\/(\d{2})\/(\d{4})$/.exec((str || "").trim());
  if (!m) return null;
  const [, d, mo, y] = m;
  const date = new Date(Number(y), Number(mo) - 1, Number(d), endOfDay ? 23 : 0, endOfDay ? 59 : 0);
  return date.getTime();
}

export default function SearchScreen({ navigation }) {
  const { obraNames } = useApp();
  const [f, setF] = useState({ obra: "", torre: "", pavimento: "", etapa: "", desde: "", ate: "", palavra: "" });
  const set = (k) => (v) => setF((p) => ({ ...p, [k]: v }));

  const aplicar = () => {
    const filters = {};
    if (f.obra) filters.obra = f.obra;
    if (f.torre) filters.torre = f.torre;
    if (f.pavimento) filters.pavimento = f.pavimento;
    if (f.etapa) filters.etapa = f.etapa;
    if (f.palavra) filters.palavra = f.palavra;
    const desde = parseBR(f.desde);
    const ate = parseBR(f.ate, true);
    if (desde) filters.desde = desde;
    if (ate) filters.ate = ate;
    navigation.navigate("MyPhotos", { filters });
  };

  const limpar = () => setF({ obra: "", torre: "", pavimento: "", etapa: "", desde: "", ate: "", palavra: "" });

  return (
    <View style={styles.container}>
      <ScreenHeader
        title="Filtros"
        right={
          <TouchableOpacity onPress={limpar}>
            <Text style={styles.clear}>Limpar</Text>
          </TouchableOpacity>
        }
      />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Select label="Obra" value={f.obra} options={obraNames} onChange={set("obra")} />
        <Select label="Torre / Bloco" value={f.torre} options={TORRES} onChange={set("torre")} />
        <Select label="Pavimento" value={f.pavimento} options={PAVIMENTOS} onChange={set("pavimento")} />
        <Select label="Serviço / Etapa" value={f.etapa} options={ETAPAS} onChange={set("etapa")} />

        <Text style={styles.label}>Período</Text>
        <View style={styles.dateRow}>
          <TextInput style={styles.date} placeholder="dd/mm/aaaa" placeholderTextColor={colors.textMuted} value={f.desde} onChangeText={set("desde")} />
          <Text style={styles.until}>até</Text>
          <TextInput style={styles.date} placeholder="dd/mm/aaaa" placeholderTextColor={colors.textMuted} value={f.ate} onChangeText={set("ate")} />
        </View>

        <Text style={styles.label}>Palavra na legenda</Text>
        <TextInput style={styles.input} placeholder="Digite uma palavra" placeholderTextColor={colors.textMuted} value={f.palavra} onChangeText={set("palavra")} />

        <Button title="Aplicar Filtros" icon="filter" onPress={aplicar} style={{ marginTop: spacing(3) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5), paddingBottom: spacing(5) },
  clear: { color: colors.white, fontSize: font.small, fontWeight: "600" },
  label: { fontSize: font.small, color: colors.text, marginBottom: 6, marginTop: spacing(1), fontWeight: "600" },
  dateRow: { flexDirection: "row", alignItems: "center" },
  date: {
    flex: 1, backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: font.body,
  },
  until: { marginHorizontal: 10, color: colors.textMuted },
  input: {
    backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: font.body,
  },
});
