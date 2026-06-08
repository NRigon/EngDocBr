import React, { useState } from "react";
import { View, Text, ScrollView, TextInput, StyleSheet, Alert } from "react-native";
import { ScreenHeader, Button } from "../components/ui";
import Select from "../components/Select";
import { colors, font, radius, spacing } from "../theme";
import { useApp } from "../context/AppContext";
import { TORRES, PAVIMENTOS, AMBIENTES, ETAPAS } from "../config";

export default function NewPhotoScreen({ navigation }) {
  const { obraNames, getObra } = useApp();
  const [form, setForm] = useState({
    obra: "",
    torre: "",
    pavimento: "",
    ambiente: "",
    etapa: "",
    legenda: "",
  });

  const set = (k) => (v) => setForm((f) => ({ ...f, [k]: v }));

  // Ao trocar a obra, reseta torre/pavimento (que dependem dela).
  const setObra = (v) => setForm((f) => ({ ...f, obra: v, torre: "", pavimento: "" }));

  // Torres/pavimentos da obra escolhida; cai no padrão se a obra não tiver listas.
  const obraSel = form.obra ? getObra(form.obra) : null;
  const torresOpts = obraSel && obraSel.torres.length ? obraSel.torres : TORRES;
  const pavimentosOpts = obraSel && obraSel.pavimentos.length ? obraSel.pavimentos : PAVIMENTOS;

  const handleNext = () => {
    if (!form.obra || !form.torre || !form.pavimento || !form.etapa || !form.legenda) {
      Alert.alert("Campos obrigatórios", "Preencha Obra, Torre/Bloco, Pavimento, Etapa e Legenda.");
      return;
    }
    navigation.navigate("Camera", { form });
  };

  return (
    <View style={styles.container}>
      <ScreenHeader title="Nova Foto" onBack={() => navigation.goBack()} />
      <ScrollView contentContainerStyle={styles.body} keyboardShouldPersistTaps="handled">
        <Text style={styles.section}>Dados da Foto</Text>

        <Select label="Obra" required value={form.obra} options={obraNames} onChange={setObra} placeholder="Selecione a obra" />
        <Select label="Torre / Bloco" required value={form.torre} options={torresOpts} onChange={set("torre")} />
        <Select label="Pavimento" required value={form.pavimento} options={pavimentosOpts} onChange={set("pavimento")} />
        <Select label="Ambiente / Local" value={form.ambiente} options={AMBIENTES} onChange={set("ambiente")} />
        <Select label="Etapa / Serviço" required value={form.etapa} options={ETAPAS} onChange={set("etapa")} />

        <Text style={styles.label}>
          Legenda da Foto <Text style={{ color: colors.danger }}>*</Text>
        </Text>
        <TextInput
          style={styles.input}
          value={form.legenda}
          onChangeText={set("legenda")}
          placeholder="Ex.: Teste de estanqueidade realizado com sucesso..."
          placeholderTextColor={colors.textMuted}
          multiline
          maxLength={500}
        />
        <Text style={styles.counter}>{form.legenda.length}/500 caracteres</Text>

        <Button title="Tirar Foto" icon="camera" onPress={handleNext} style={{ marginTop: spacing(2) }} />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: colors.bg },
  body: { padding: spacing(2.5), paddingBottom: spacing(5) },
  section: { fontSize: font.h2, fontWeight: "700", color: colors.navy, marginBottom: spacing(2) },
  label: { fontSize: font.small, color: colors.text, marginBottom: 6, fontWeight: "600" },
  input: {
    backgroundColor: colors.inputBg, borderWidth: 1, borderColor: colors.border,
    borderRadius: radius.md, padding: 14, minHeight: 96, textAlignVertical: "top",
    fontSize: font.body, color: colors.text,
  },
  counter: { fontSize: font.tiny, color: colors.textMuted, marginTop: 4, textAlign: "right" },
});
