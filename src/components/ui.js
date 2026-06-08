import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { colors, radius, font, spacing, shadow } from "../theme";

// Cabeçalho azul-marinho padrão das telas internas.
export function ScreenHeader({ title, onBack, right }) {
  return (
    <View style={hs.header}>
      {onBack ? (
        <TouchableOpacity onPress={onBack} hitSlop={10}>
          <Ionicons name="arrow-back" size={24} color={colors.white} />
        </TouchableOpacity>
      ) : (
        <View style={{ width: 24 }} />
      )}
      <Text style={hs.title}>{title}</Text>
      <View style={{ width: 24, alignItems: "flex-end" }}>{right}</View>
    </View>
  );
}

// Botão primário (azul) / secundário (contorno).
export function Button({ title, onPress, loading, variant = "primary", icon, disabled, style }) {
  const isPrimary = variant === "primary";
  const isAmber = variant === "amber";
  return (
    <TouchableOpacity
      style={[
        bs.btn,
        isPrimary && bs.primary,
        isAmber && bs.amber,
        variant === "outline" && bs.outline,
        (disabled || loading) && bs.disabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled || loading}
      activeOpacity={0.85}
    >
      {loading ? (
        <ActivityIndicator color={variant === "outline" ? colors.blue : colors.white} />
      ) : (
        <View style={bs.row}>
          {icon ? (
            <Ionicons
              name={icon}
              size={18}
              color={variant === "outline" ? colors.blue : colors.white}
              style={{ marginRight: 8 }}
            />
          ) : null}
          <Text style={[bs.text, variant === "outline" && bs.outlineText]}>{title}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

export function Card({ children, style }) {
  return <View style={[cs.card, style]}>{children}</View>;
}

const hs = StyleSheet.create({
  header: {
    backgroundColor: colors.navy,
    paddingTop: 44,
    paddingBottom: spacing(2),
    paddingHorizontal: spacing(2),
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  title: { color: colors.white, fontSize: font.h2, fontWeight: "700" },
});

const bs = StyleSheet.create({
  btn: { borderRadius: radius.md, paddingVertical: 15, alignItems: "center", justifyContent: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  primary: { backgroundColor: colors.blue },
  amber: { backgroundColor: colors.amber },
  outline: { backgroundColor: "transparent", borderWidth: 1.5, borderColor: colors.blue },
  disabled: { opacity: 0.55 },
  text: { color: colors.white, fontSize: font.body, fontWeight: "700" },
  outlineText: { color: colors.blue },
});

const cs = StyleSheet.create({
  card: {
    backgroundColor: colors.white,
    borderRadius: radius.md,
    padding: spacing(2),
    ...shadow,
  },
});
