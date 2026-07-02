import React from 'react';
import { StyleSheet, Text, View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';

export default function HomeScreen() {
  const router = useRouter();

  return (
    <View style={style.container}>
      <Text style={style.title}>PocketQuest 🗺️✨</Text>
      <Text style={style.subtitle}>
        Mach deine Umgebung zu einem Abenteuer. Entdecke ortsbasierte Nachrichten und meistere den Quest-Modus!
      </Text>

      <View style={style.statusCard}>
        <Text style={style.statusTitle}>System-Status:</Text>
        <Text style={style.statusText}>🟢 Bereit für das nächste Abenteuer</Text>
      </View>

      <Pressable
        style={({ pressed }) => [
          style.button,
          pressed && style.buttonPressed
        ]}
        onPress={() => router.push('/quest-mode')}
      >
        <Text style={style.buttonText}>Quest-Modus starten 🚀</Text>
      </Pressable>
    </View>
  );
}

const style = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#121214',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 12,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#a1a1aa',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  statusCard: {
    backgroundColor: '#1f1f23',
    padding: 16,
    borderRadius: 12,
    width: '100%',
    marginBottom: 40,
    borderWidth: 1,
    borderColor: '#2e2e33',
  },
  statusTitle: {
    color: '#71717a',
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 4,
  },
  statusText: {
    color: '#e4e4e7',
    fontSize: 16,
  },
  button: {
    backgroundColor: '#6366f1',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#6366f1',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 5,
  },
  buttonPressed: {
    opacity: 0.8,
    transform: [{ scale: 0.98 }],
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
});