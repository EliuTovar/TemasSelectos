// hooks/useAuth.js
import { AUTH_STORAGE_KEY, DEFAULT_PASSWORD, DEFAULT_USER } from '@/constants/auth';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useMemo, useState } from 'react';

export const useAuth = () => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [isLoading, setIsLoading] = useState(true);

    // 1. Verificar estado al cargar la app
    useEffect(() => {
        const checkAuthStatus = async () => {
            try {
                const storedAuth = await AsyncStorage.getItem(AUTH_STORAGE_KEY);
                if (storedAuth === 'true') {
                    setIsAuthenticated(true);
                }
            } catch (e) {
                console.error("Error al leer estado de auth:", e);
            } finally {
                // ✅ CRUCIAL: Esto asegura que el estado de carga se resuelve
                setIsLoading(false); 
            }
        };
        checkAuthStatus();
    }, []);

    // 2. Memoizar las funciones de login y logout para evitar re-renderizados
    const authFunctions = useMemo(() => ({
        // Función de inicio de sesión
        login: async (passwordInput) => {
            const isUserValid = true; 
            const isPasswordValid = passwordInput === DEFAULT_PASSWORD;

            if (isUserValid && isPasswordValid) {
                await AsyncStorage.setItem(AUTH_STORAGE_KEY, 'true');
                setIsAuthenticated(true);
                return true;
            } else {
                return false; 
            }
        },

        // Función de cierre de sesión
        logout: async () => {
            await AsyncStorage.removeItem(AUTH_STORAGE_KEY);
            setIsAuthenticated(false);
        },
    }), []); // Dependencia vacía si setIsAuthenticated es estable

    return {
        isAuthenticated,
        isLoading,
        login: authFunctions.login,
        logout: authFunctions.logout,
        defaultUsername: DEFAULT_USER,
    };
};