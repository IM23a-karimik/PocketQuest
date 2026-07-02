import React, {useState, useEffect, useRef} from 'react';
import {StyleSheet, Text, View, Pressable, ActivityIndicator, Animated} from 'react-native';
import * as Location from 'expo-location';
import {Accelerometer} from 'expo-sensors';
import {useRouter} from 'expo-router';

export default function QuestModeScreen() {
    const router = useRouter();
    const [location, setLocation] = useState<Location.LocationObject | null>(null);
    const [errorMsg, setErrorMsg] = useState<string | null>(null);

    const [targetCoords, setTargetCoords] = useState<{ latitude: number; longitude: number } | null>(null);
    const [distance, setDistance] = useState<number | null>(null);
    const [questCleared, setQuestCleared] = useState<boolean>(false);

    // Neuer State für die dynamische Hintergrundfarbe (Accelerometer)
    const [tiltColor, setTiltColor] = useState<string>('#121214');
    const smoothedSensor = useRef({x: 0, y: 0}).current;

    const scaleAnim = useRef(new Animated.Value(1)).current;
    const opacityAnim = useRef(new Animated.Value(1)).current;

    const TEST_RADIUS_METERS = 2;

    const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number) => {
        const R = 6371e3;
        const phi1 = (lat1 * Math.PI) / 180;
        const phi2 = (lat2 * Math.PI) / 180;
        const deltaPhi = ((lat2 - lat1) * Math.PI) / 180;
        const deltaLambda = ((lon2 - lon1) * Math.PI) / 180;

        const a = Math.sin(deltaPhi / 2) * Math.sin(deltaPhi / 2) +
            Math.cos(phi1) * Math.cos(phi2) * Math.sin(deltaLambda / 2) * Math.sin(deltaLambda / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

        return R * c;
    };

    // 1. Accelerometer für den Farb-Hintergrund (Weich & Beruhigt)
    useEffect(() => {
        Accelerometer.setUpdateInterval(30); // Sehr schnell abfragen für die flüssige Mathematik

        const sub = Accelerometer.addListener(({x, y}) => {
            // LOW-PASS FILTER: Glättet das Zittern (Noise)
            // alpha = 0.05 bedeutet: Er nimmt pro Frame nur 5% der neuen Bewegung auf.
            // Das sorgt für extrem weiche, "schwebende" Übergänge ohne Flackern!
            const alpha = 0.05;
            smoothedSensor.x = smoothedSensor.x + alpha * (x - smoothedSensor.x);
            smoothedSensor.y = smoothedSensor.y + alpha * (y - smoothedSensor.y);

            // SANFTE FARBEN: Wir nutzen sehr dunkle, mysteriöse Töne (Pastell / Slate)
            // Statt von 0 auf 255 zu knallen, bewegen wir uns nur im Bereich 15 bis 45
            const r = Math.round(15 + (smoothedSensor.x + 1) * 15);
            const g = Math.round(15 + (smoothedSensor.y + 1) * 15);
            const b = 50; // Ein konstanter, edler Dunkelblau-Anteil

            if (!questCleared) {
                setTiltColor(`rgb(${r}, ${g}, ${b})`);
            } else {
                setTiltColor('#064e3b'); // Dunkelgrün bei Erfolg
            }
        });

        // IMMER den Sensor aufräumen!
        return () => sub.remove();
    }, [questCleared, smoothedSensor]);

    // 2. NEU: Dynamischer Radar basierend auf Distanz
    useEffect(() => {
        if (questCleared) return;

        const currentDist = distance || 6;
        // Je näher (< 6m), desto schneller (kleinere Duration) und desto grösser (grösserer Scale)
        const speed = Math.max(400, currentDist * 200);
        const maxScale = Math.max(1.5, 6 - currentDist);

        scaleAnim.setValue(1);
        opacityAnim.setValue(1);

        const anim = Animated.loop(
            Animated.parallel([
                Animated.timing(scaleAnim, {
                    toValue: maxScale,
                    duration: speed,
                    useNativeDriver: true,
                }),
                Animated.timing(opacityAnim, {
                    toValue: 0,
                    duration: speed,
                    useNativeDriver: true,
                })
            ])
        );
        anim.start();

        return () => anim.stop();
    }, [distance, questCleared]);

    // GPS Tracking
    useEffect(() => {
        let subscription: Location.LocationSubscription | null = null;

        async function startLocationTracking() {
            let {status} = await Location.getForegroundPermissionsAsync();
            if (status !== 'granted') {
                const requestResult = await Location.requestForegroundPermissionsAsync();
                status = requestResult.status;
            }

            if (status !== 'granted') {
                setErrorMsg('Berechtigung abgelehnt.');
                return;
            }

            const initialLocation = await Location.getCurrentPositionAsync({accuracy: Location.Accuracy.High});
            setLocation(initialLocation);

            // Spawnt das Ziel ca. 11 Meter entfernt
            setTargetCoords({
                latitude: initialLocation.coords.latitude + 0.00010,
                longitude: initialLocation.coords.longitude,
            });

            subscription = await Location.watchPositionAsync(
                {
                    accuracy: Location.Accuracy.BestForNavigation,
                    timeInterval: 1000,
                    distanceInterval: 0.5,
                },
                (newLocation) => {
                    setLocation(newLocation);
                }
            );
        }

        startLocationTracking();
        return () => subscription?.remove();
    }, []);

    // Distanz berechnen
    useEffect(() => {
        if (location && targetCoords) {
            const d = calculateDistance(
                location.coords.latitude,
                location.coords.longitude,
                targetCoords.latitude,
                targetCoords.longitude
            );
            setDistance(d);

            if (d <= TEST_RADIUS_METERS) {
                setQuestCleared(true);
            }
        }
    }, [location, targetCoords]);

    if (errorMsg) {
        return (
            <View style={[style.container, {backgroundColor: '#121214'}]}>
                <Text style={style.errorText}>{errorMsg}</Text>
                <Pressable style={style.backButton} onPress={() => router.back()}>
                    <Text style={style.buttonText}>Zurück</Text>
                </Pressable>
            </View>
        );
    }

    if (!location || !distance) {
        return (
            <View style={[style.container, {backgroundColor: '#121214'}]}>
                <ActivityIndicator size="large" color="#6366f1"/>
                <Text style={[style.text, {marginTop: 16}]}>Lokalisiere Satelliten...</Text>
            </View>
        );
    }

    return (
        // Hier wenden wir die dynamische Sensor-Farbe auf den Hintergrund an!
        <View style={[style.container, {backgroundColor: tiltColor}]}>
            <Text style={style.header}>Geo-Quest aktiv 📍</Text>

            <View style={style.card}>
                <Text style={style.label}>Distanz zur versteckten Nachricht:</Text>
                <Text style={[style.distanceValue, questCleared && style.textSuccess]}>
                    {distance.toFixed(1)} Meter
                </Text>
                <Text style={style.hint}>Zielradius: {TEST_RADIUS_METERS}m</Text>
            </View>

            {questCleared ? (
                <View style={style.messageBox}>
                    <Text style={style.messageTitle}>🎉 Nachricht freigeschaltet!</Text>
                    <Text style={style.messageContent}>
                        "Willkommen bei PocketQuest! Das Geofencing funktioniert auf den Meter genau. Gut gemacht!"
                    </Text>
                </View>
            ) : (
                <View style={style.radarContainer}>
                    <Animated.View
                        style={[
                            style.radarPulse,
                            {transform: [{scale: scaleAnim}], opacity: opacityAnim}
                        ]}
                    />
                    <View style={style.radarCenter}/>
                </View>
            )}

            <Pressable style={style.backButton} onPress={() => router.back()}>
                <Text style={style.buttonText}>Abenteuer beenden ↩️</Text>
            </Pressable>
        </View>
    );
}

const style = StyleSheet.create({
    container: {
        flex: 1,
        padding: 24,
        justifyContent: 'center',
    },
    header: {
        fontSize: 28,
        fontWeight: 'bold',
        color: '#fff',
        textAlign: 'center',
        marginBottom: 24,
        textShadowColor: 'rgba(0,0,0,0.5)',
        textShadowOffset: {width: 0, height: 2},
        textShadowRadius: 4,
    },
    card: {
        backgroundColor: 'rgba(31, 31, 35, 0.8)', // Leicht transparent gemacht
        padding: 16,
        borderRadius: 12,
        marginBottom: 16,
        borderWidth: 1,
        borderColor: 'rgba(46, 46, 51, 0.5)',
    },
    label: {
        color: '#d1d5db',
        fontSize: 14,
        fontWeight: '600',
        marginBottom: 6,
    },
    distanceValue: {
        fontSize: 36,
        fontWeight: 'bold',
        color: '#fbbf24',
        textAlign: 'center',
        marginVertical: 10,
    },
    textSuccess: {
        color: '#34d399',
    },
    hint: {
        color: '#9ca3af',
        textAlign: 'center',
        fontSize: 14,
    },
    messageBox: {
        backgroundColor: '#10b981',
        padding: 20,
        borderRadius: 12,
        marginTop: 12,
        marginBottom: 40,
        shadowColor: '#000',
        shadowOffset: {width: 0, height: 4},
        shadowOpacity: 0.3,
        shadowRadius: 5,
    },
    messageTitle: {
        color: '#fff',
        fontSize: 18,
        fontWeight: 'bold',
        marginBottom: 6,
    },
    messageContent: {
        color: '#d1fae5',
        fontSize: 15,
        lineHeight: 22,
    },
    backButton: {
        backgroundColor: 'rgba(0, 0, 0, 0.5)',
        paddingVertical: 16,
        borderRadius: 12,
        alignItems: 'center',
        marginTop: 20,
    },
    buttonText: {
        color: '#fff',
        fontSize: 16,
        fontWeight: 'bold',
    },
    errorText: {
        color: '#ef4444',
        fontSize: 16,
        textAlign: 'center',
        marginBottom: 24,
    },
    text: {
        color: '#fff',
        textAlign: 'center',
    },
    radarContainer: {
        alignItems: 'center',
        justifyContent: 'center',
        height: 150,
        marginVertical: 20,
    },
    radarCenter: {
        position: 'absolute',
        width: 20,
        height: 20,
        borderRadius: 10,
        backgroundColor: '#fff', // Radar in weiss, damit es auf den Farben knallt
        zIndex: 2,
    },
    radarPulse: {
        position: 'absolute',
        width: 40,
        height: 40,
        borderRadius: 20,
        backgroundColor: 'rgba(255, 255, 255, 0.6)',
        zIndex: 1,
    },
});