import { useCallback, useEffect, useState } from "react";
import { View } from "react-native";
import { Slot } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import { useFonts, Figtree_700Bold } from "@expo-google-fonts/figtree";
import { Intro } from "../components/Intro";
import { C } from "../components/ui";

// Keep the native splash (the wordmark on cream) up until the heading font is ready, then hand off
// to the in-app intro, which starts from the same frame.
SplashScreen.preventAutoHideAsync().catch(() => {});

export default function RootLayout() {
  const [loaded, error] = useFonts({ Figtree_700Bold });
  const [intro, setIntro] = useState(true);
  const ready = loaded || !!error;
  useEffect(() => { if (ready) SplashScreen.hideAsync().catch(() => {}); }, [ready]);
  const done = useCallback(() => setIntro(false), []);
  if (!ready) return <View style={{ flex: 1, backgroundColor: C.bg }} />;
  return <View style={{ flex: 1, backgroundColor: C.bg }}>
    <Slot />
    {intro && <Intro onDone={done} />}
  </View>;
}
