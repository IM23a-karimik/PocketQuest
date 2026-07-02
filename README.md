# PocketQuest 🗺️✨

PocketQuest macht deine Umgebung zu einem Abenteuer. Basierend auf realen Standorten und Sensoren kannst du in deiner echten Welt Quests bestreiten und versteckte Nachrichten finden.

## 🚀 Der App-Pitch
* **App-Idee:** Eine interaktive Gamification-App, bei der die Bewegung und der Winkel des Smartphones das Spielerlebnis in Echtzeit steuern und ortsbasierte Nachrichten freigeschaltet werden.
* **Zielgruppe:** Mobile-Gamer, Geocaching-Begeisterte und Entdecker, die ihre Umgebung spielerisch erkunden wollen.
* **Wichtigste Funktionen:**
  1. **Quest-Modus (Neigungssteuerung):** Ein Minigame, das dynamisch auf den Haltewinkel des Smartphones reagiert.
  2. **Geo-Messages (Geofencing):** Nachrichten, die auf einer Karte hinterlegt sind und erst sichtbar werden, wenn sich der User auf weniger als 20m nähert.

## 🛠️ Geplanter Tech-Stack
* **Frontend:** React Native (mit TypeScript) via Expo
* **Navigation:** Expo Router (File-based Routing)
* **Sensorik:** `expo-sensors` (Accelerometer) und `expo-location` (GPS)
* **Dokumentation:** [One-Pager (Aufgabe 6.1)](./docs/architecture.md) & [Storyboard](./storyboards/storyboard.png)

---

## 📖 Runbook (Projekt starten)

Folge diesen Schritten, um das Projekt lokal aufzusetzen und zu starten:

1. **Repository clonen:**
   ```bash
   git clone <DEIN_REPOSITORY_LINK>
   cd PocketQuest

2. **Abhängigkeiten installieren:**
    ```bash
    npm install
    ```

3. **Expo Development Server starten:**
    ```bash
    npm start
    ```
   
4. **Testen: Scanne den QR-Code im Terminal mit der Expo Go App auf deinem Smartphone.**