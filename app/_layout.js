// app/_layout.js

import { COLORS } from '@/constants/colors';
import { useAuth } from '@/hooks/useAuth';
// 🚨 Importar 'router' para las redirecciones
import { SplashScreen, Stack, router } from 'expo-router';
import { useEffect } from 'react';
import { StatusBar } from 'react-native';

// Evita que la pantalla de splash se oculte automáticamente
SplashScreen.preventAutoHideAsync();

export default function RootLayout() {
    const { isAuthenticated, isLoading } = useAuth(); 

    // ✅ LÓGICA CLAVE: Manejo de Splash Screen y Redirección
    useEffect(() => {
        // No hacemos nada mientras se está cargando el estado de autenticación
        if (isLoading) return; 

        // Una vez que el estado de carga se resuelve, ocultamos el splash
        SplashScreen.hideAsync();

        // Si NO está autenticado (el nuevo valor por defecto), forzamos al login.
        if (!isAuthenticated) {
            router.replace('/login'); 
        } else {
            // Si SÍ está autenticado (solo ocurre justo después de un login exitoso), 
            // nos aseguramos de que esté en el área principal de la app.
            router.replace('/(tabs)');
        }
    }, [isAuthenticated, isLoading]); // Se re-ejecuta cuando estos estados cambian

    // Muestra una pantalla vacía o de carga mientras isLoading es true
    if (isLoading) {
        return null; 
    }

    return (
        <>
            {/* Configuración global de la barra de estado */}
            <StatusBar barStyle="light-content" backgroundColor={COLORS.BACKGROUND_DARK} />
        
            {/* Stack de navegación principal */}
            <Stack
                screenOptions={{
                    headerStyle: {
                        backgroundColor: COLORS.BACKGROUND_DARK, 
                    },
                    headerTintColor: COLORS.ACCENT_GOLD, 
                    headerTitleStyle: {
                        fontWeight: 'bold',
                    },
                    // ✅ CORRECCIÓN: Elimina el flash blanco en las transiciones de Stack
                    contentStyle: {
                        backgroundColor: COLORS.BACKGROUND_DARK, 
                    }
                }}
            >
                {/* La pantalla de login, sin header */}
                <Stack.Screen name="login" options={{ headerShown: false }} />
                
                {/* El grupo de tabs, sin header (el header lo maneja (tabs)/_layout.js) */}
                <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
                
                {/* Las demás pantallas (detalle-cliente, editar-cliente, etc.) heredarán 
                    el estilo del Stack principal por defecto. */}
            </Stack>
        </>
    );
}