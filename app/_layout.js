// app/_layout.js

import { useAuth } from '@/hooks/useAuth';
import { SplashScreen, Stack } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'react-native'; // Importar StatusBar

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', // Fondo principal oscuro
    ACCENT_GOLD: '#b8860b',    // Dorado/Ocre para títulos y botones de acento
};

// Muestra el splash screen mientras cargamos el estado inicial de la app.
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const { isAuthenticated, isLoading } = useAuth(); 

    useEffect(() => {
        if (isLoading) return; 

        // Oculta el splash screen una vez que hemos cargado el estado
        SplashScreen.hideAsync();

        // Lógica de Redirección... (Se mantiene la lógica original)
        if (isAuthenticated) {
            // Lógica para autenticado
        } else {
            // Lógica para no autenticado
        }
    }, [isAuthenticated, isLoading]);

    if (isLoading) {
        return null; 
    }

    return (
        <>
            {/* 🌟 Configuración de la barra de estado global 🌟 */}
            <StatusBar barStyle="light-content" backgroundColor={COLORS.BACKGROUND_DARK} />
        
            <Stack
                // 🌟 APLICACIÓN DE ESTILOS GLOBALES DEL STACK 🌟
                // Estos estilos se aplican a todas las pantallas que tengan header activado,
                // salvo que sean sobrescritos por la pantalla interna (e.g., TabsLayout)
                screenOptions={{
                    headerStyle: {
                        backgroundColor: COLORS.BACKGROUND_DARK, // Fondo oscuro para todos los headers
                    },
                    headerTintColor: COLORS.ACCENT_GOLD, // Títulos y botones de navegación en dorado
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                    // El color de fondo de las vistas por defecto será oscuro
                    contentStyle: {
                        backgroundColor: COLORS.BACKGROUND_DARK,
                    }
                }}
            >
                {/* Pantalla de Login (Sin Header) */}
                <Stack.Screen name="login" options={{ headerShown: false }} />
                
                {/* Layout Principal (Tabs) (Sin Header en este Stack, el Header se maneja dentro de (tabs)/_layout.js) */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />

                {/* Las demás rutas (agregar-cliente, detalle-cliente, etc.) heredan los estilos de este Stack. */}
            </Stack>
        </>
    );
}