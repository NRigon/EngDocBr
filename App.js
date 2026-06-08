import React, { useEffect } from "react";
import { View, ActivityIndicator } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import * as ScreenOrientation from "expo-screen-orientation";

import { AppProvider, useApp } from "./src/context/AppContext";
import { colors } from "./src/theme";

import TabNavigator from "./src/navigation/TabNavigator";
import NewPhotoScreen from "./src/screens/NewPhotoScreen";
import CameraScreen from "./src/screens/CameraScreen";
import PreviewScreen from "./src/screens/PreviewScreen";
import UploadingScreen from "./src/screens/UploadingScreen";
import SuccessScreen from "./src/screens/SuccessScreen";
import MyPhotosScreen from "./src/screens/MyPhotosScreen";
import PhotoDetailScreen from "./src/screens/PhotoDetailScreen";
import ManageObrasScreen from "./src/screens/ManageObrasScreen";
import ObraFormScreen from "./src/screens/ObraFormScreen";
import FoldersScreen from "./src/screens/FoldersScreen";

const Stack = createNativeStackNavigator();

function RootNavigator() {
  const { ready } = useApp();

  if (!ready) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.navy, justifyContent: "center", alignItems: "center" }}>
        <ActivityIndicator color={colors.white} size="large" />
      </View>
    );
  }

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      <Stack.Screen name="Tabs" component={TabNavigator} />
      <Stack.Screen name="NewPhoto" component={NewPhotoScreen} />
      <Stack.Screen name="Camera" component={CameraScreen} />
      <Stack.Screen name="Preview" component={PreviewScreen} />
      <Stack.Screen name="Uploading" component={UploadingScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="Success" component={SuccessScreen} options={{ gestureEnabled: false }} />
      <Stack.Screen name="MyPhotos" component={MyPhotosScreen} />
      <Stack.Screen name="Folders" component={FoldersScreen} />
      <Stack.Screen name="PhotoDetail" component={PhotoDetailScreen} />
      <Stack.Screen name="Obras" component={ManageObrasScreen} />
      <Stack.Screen name="ObraForm" component={ObraFormScreen} />
    </Stack.Navigator>
  );
}

export default function App() {
  // App em modo retrato por padrão (só a câmera trava em paisagem).
  useEffect(() => {
    ScreenOrientation.lockAsync(
      ScreenOrientation.OrientationLock.PORTRAIT_UP
    ).catch(() => {});
  }, []);

  return (
    <SafeAreaProvider>
      <AppProvider>
        <NavigationContainer>
          <StatusBar style="light" />
          <RootNavigator />
        </NavigationContainer>
      </AppProvider>
    </SafeAreaProvider>
  );
}
