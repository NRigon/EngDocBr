import React from "react";
import { View, TouchableOpacity, StyleSheet } from "react-native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";
import { colors, shadow } from "../theme";

import HomeScreen from "../screens/HomeScreen";
import SearchScreen from "../screens/SearchScreen";
import ReportsScreen from "../screens/ReportsScreen";
import ProfileScreen from "../screens/ProfileScreen";

const Tab = createBottomTabNavigator();

// Tela "fantasma": a aba central só dispara a navegação para o fluxo de foto.
function CameraTabPlaceholder() {
  return <View style={{ flex: 1, backgroundColor: colors.bg }} />;
}

// Botão central destacado (FAB) da câmera.
function CameraButton({ onPress }) {
  return (
    <TouchableOpacity style={styles.fabWrap} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.fab}>
        <Ionicons name="camera" size={26} color={colors.white} />
      </View>
    </TouchableOpacity>
  );
}

export default function TabNavigator() {
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: colors.navy,
        tabBarInactiveTintColor: colors.textMuted,
        tabBarStyle: styles.tabBar,
        tabBarLabelStyle: { fontSize: 11, fontWeight: "600" },
      }}
    >
      <Tab.Screen
        name="Início"
        component={HomeScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="home" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Buscar"
        component={SearchScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="search" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="CâmeraTab"
        component={CameraTabPlaceholder}
        options={{
          tabBarLabel: () => null,
          tabBarButton: (props) => (
            <CameraButton onPress={() => props.onPress?.()} />
          ),
        }}
        listeners={({ navigation }) => ({
          tabPress: (e) => {
            e.preventDefault();
            navigation.navigate("NewPhoto");
          },
        })}
      />
      <Tab.Screen
        name="Relatórios"
        component={ReportsScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="document-text" size={size} color={color} /> }}
      />
      <Tab.Screen
        name="Perfil"
        component={ProfileScreen}
        options={{ tabBarIcon: ({ color, size }) => <Ionicons name="person" size={size} color={color} /> }}
      />
    </Tab.Navigator>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 64,
    paddingBottom: 8,
    paddingTop: 8,
    backgroundColor: colors.white,
    borderTopColor: colors.border,
  },
  fabWrap: { top: -18, justifyContent: "center", alignItems: "center", flex: 1 },
  fab: {
    width: 58,
    height: 58,
    borderRadius: 29,
    backgroundColor: colors.navy,
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 4,
    borderColor: colors.white,
    ...shadow,
  },
});
