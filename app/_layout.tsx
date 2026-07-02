import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false, // Schaltet die hässliche weisse Standard-Leiste oben ab
        animation: 'slide_from_right' // Coole Animation beim Wechseln
      }}
    >
      <Stack.Screen name="index" />
      <Stack.Screen name="quest-mode" />
    </Stack>
  );
}