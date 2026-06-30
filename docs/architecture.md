# Architektur & Datenmodell: PocketQuest

Diese Dokumentation beschreibt die technische Architektur der PocketQuest-App.

## 1. Komponenten (UI-Bausteine)

Die App ist modular aufgebaut, um die Wartbarkeit zu erhöhen:

* **`HeaderBar`**: Konsistentes Branding auf allen Screens.
* **`ActionCard`**: Wiederverwendbare Karte mit Schatten-Effekt für Dashboard-Aktionen.
* **`PulseIndicator`**: Zentrale Komponente im Such-Modus; visualisiert das Audio/Haptik-Feedback via
  Reanimated-Animationen.
* **`FeedbackButton`**: Standardisierter Button in der Daumenzone für `Start`, `Reset` und `Next`.

## 2. Navigation

Die App verwendet ein **Stack-basiertes Navigationsschema** (`expo-router`), um einen klaren linearen Ablauf der Quest
zu gewährleisten:

* **`index` (Dashboard)**: Einstiegspunkt, zeigt Historie und Start-Button.
* **`calibration`**: Modal/Overlay zur Initialisierung der Sensoren.
* **`quest-mode`**: Vollbild-Screen für die aktive Suche (ohne UI-Elemente).
* **`result`**: Screen zur Anzeige der erreichten Zeit und Genauigkeit.

## 3. Datenmodell

Die App verwaltet zwei zentrale Datentypen:

### QuestSession (Gespeicherte Historie)

```typescript
interface QuestSession {
    id: string;
    timestamp: number;
    durationMs: number;
    accuracy: number;
    targetCoords: {
        x: number;
        y: number;
        z: number;
    };
}

interface QuestSettings {
    radius: number;
    difficulty: 'easy' | 'hard';
    hapticEnabled: boolean;
}
```

4. Zustand & Side-Effekte
   Globaler Zustand (QuestContext)

   Storage: Speicherung der QuestSession-Historie in AsyncStorage.

   Configuration: Verwaltung der QuestSettings.

Lokaler Zustand (Screen-spezifisch)

    isCalibrating: Boolean-Flag für den Kalibrierungs-Status.

    currentDistance: Live-Distanz-Wert zum Ziel (Berechnung: 20Hz).

    pulseValue: Wert für die visuelle Puls-Animation des PulseIndicator.

Side-Effekte

    Sensoren: Subscription auf Accelerometer und Magnetometer im quest-mode.

    Audio/Haptik: Trigger basierend auf currentDistance (Audio-Pitch-Shift & Vibrations-Intervall).

    Storage: AsyncStorage.setItem() bei Abschluss einer Quest.