import React, { useState } from "react";
import { View, Text, TextInput, ScrollView, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { ScreenHeader, Button } from "../components/ui";
import Select from "../components/Select";
import { colors, font, radius, spacing } from "../theme";
import { useApp } from "../context/AppContext";
import { OBRA_STATUS, TORRES, PAVIMENTOS } from "../config";

// Editor de lista por "chips" (adicionar / remover itens).
function Chips({ label, itens, onAdd, onRemove }) {
  const [texto, setTexto] = useState("");
  const adicionar = () => {
    const v = texto.trim();
    if (v && !itens.includes(v)) onAdd(v);
    setTexto("");
  };
  return (
    <View style={{ marginBottom: spacing(2) }}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.addRow}>
        <TextInput
          style={styles.input}
          value={texto}
          onChangeText={setTexto}
          placeholder={`Adicionar ${label.toLowerCase()}`}
          placeholderTextColor={colors.textMuted}
          onSubmitEditing={adicionar}
        />
        <TouchableOpacity style={styles.addBtn} onPress={adicionar}>
          <Ionicons name="add" size={24} color={colors.white} />
        </TouchableOpacity>
      </View>
      <View style={styles.chipsWrap}>
        {itens.length === 0 ? (
          <Text style={styles.empty}>Nenhum item. Adicione acima.</Text>
        ) : (
          itens.map((it) => (
            <View key={it} style={styles.chip}>
              <Text style={styles.chipText}>{it}</Text>
              <TouchableOpacity onPress={() => onRemove(it)} hitSlop={6}>
                <Ionicons name="close-circle" size={18} color={colors.textMuted} />
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </View>
  );
}

export default function ObraFormScreen({ navigation, route }) {
  const editing = route.params?.obra || null;
  const { obras, addObra, updateObra } = useApp();

  const [nome, setNome] = useState(editing?.nome || "");
  const [status, setStatus] = useState(editing?.status || "Ativa");
  const [torres, setTorres] = useState(editing?.torres || TORRES);
  const [pavimentos, setPavimentos] = useState(editing?.pavimentos || PAVIMENTOS);

  const salvar = async () => {
    const n = nome.trim();
    if (!n) {
      Alert.alert("Nome obrigatório", "Informe o nome da obra.");
      return;
    }
    const duplicada = obras.some((o) => o.nome === n && o.nome !== editing?.nome);
    if (duplicada) {
      Alert.alert("Obra existente", "Já existe uma obra com esse nome.");
      return;
    }
    const dados = { nome: n, status, torres, pavimentos };
    if (editing) await updateObra(editing.nome, dados);
    else await addObra(dados);
    navigation.goBack();
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title={editing ? "Editar Obra" : "Nova Obra"} onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.label}>Nome da obra <Text style={{ color: colors.danger }}>*</Text></Text>
        <TextInput
          style={styles.input}
          value={nome}
          onChangeText={setNome}
          placeholder="Ex.: Residencial Horizonte"
          placeholderTextColor={colors.textMuted}
        />

        <View style={{ height: spacing(2) }} />
        <Select label="Status" value={status} options={OBRA_STATUS} onChange={setStatus} />

        <Chips
          label="Torres / Blocos"
          itens={torres}
          onAdd={(v) => setTorres((a) => [...a, v])}
          onRemove={(v) => setTorres((a) => a.filter((x) => x !== v))}
        />
        <Chips
          label="Pavimentos"
          itens={pavimentos}
          onAdd={(v) => setPavimentos((a) => [...a, v])}
          onRemove={(v) => setPavimentos((a) => a.filter((x) => x !== v))}
        />

        <Button title={editing ? "Salvar alterações" : "Cadastrar obra"} icon="checkmark" onPress={salvar} style={{ marginTop: spacing(1) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5), paddingBottom: spacing(5) },
  label: { fontSize: font.small, color: colors.text, marginBottom: 6, fontWeight: "600" },
  addRow: { flexDirection: "row", gap: 10 },
  input: {
    flex: 1, backgroundColor: colors.white, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, paddingHorizontal: 14, paddingVertical: 12, color: colors.text, fontSize: font.body,
  },
  addBtn: { width: 48, height: 48, borderRadius: radius.md, backgroundColor: colors.blue, alignItems: "center", justifyContent: "center" },
  chipsWrap: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  empty: { color: colors.textMuted, fontSize: font.small, fontStyle: "italic" },
  chip: {
    flexDirection: "row", alignItems: "center", gap: 6, backgroundColor: colors.white,
    borderWidth: 1, borderColor: colors.border, borderRadius: radius.pill, paddingHorizontal: 12, paddingVertical: 7,
  },
  chipText: { color: colors.text, fontSize: font.small, fontWeight: "500" },
});
