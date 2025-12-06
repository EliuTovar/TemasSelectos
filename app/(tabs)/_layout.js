// (tabs)/_layout.js

import { COLORS } from '@/constants/colors'; // ⬅️ Importamos COLORS
import { useAuth } from '@/hooks/useAuth';
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs, router } from 'expo-router';
import { useCallback } from 'react'; // ⬅️ Importamos useCallback
import { StyleSheet, Text, TouchableOpacity } from 'react-native';

export default function TabsLayout() {
    const { logout } = useAuth(); 
    
    // ✅ OPTIMIZACIÓN: Memoizar la función de logout
    const handleLogout = useCallback(async () => {
        await logout();
        router.replace('/login');
    }, [logout]); 

    return (
        <Tabs
            screenOptions={{
                headerShown: true, 
                
                headerStyle: {
                    backgroundColor: COLORS.BACKGROUND_DARK, 
                },
                headerTintColor: COLORS.ACCENT_GOLD,
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
                
                // ✅ CORRECCIÓN: Elimina el flash blanco al cambiar de pestaña
                contentStyle: { 
                    backgroundColor: COLORS.BACKGROUND_DARK,
                },
                
                headerRight: () => (
                    <TouchableOpacity 
                        onPress={handleLogout} 
                        style={styles.logoutButton}
                    >
                        <Text style={styles.logoutButtonText}>Salir</Text>
                    </TouchableOpacity>
                ),

                tabBarActiveTintColor: COLORS.ACCENT_GOLD,
                tabBarInactiveTintColor: COLORS.INACTIVE_ICON,
                tabBarStyle: {
                    backgroundColor: COLORS.TAB_BAR_BG,
                    borderTopColor: COLORS.ACCENT_GOLD,
                    borderTopWidth: 1,
                    height: 60,
                },
            }}
        >
            <Tabs.Screen
                name="index"
                options={{
                    title: 'Activos', 
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons name="person-outline" size={26} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="archivados"
                options={{
                    title: 'Archivados', 
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons name="archive" size={26} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    logoutButton: {
        marginRight: 15,
        backgroundColor: COLORS.BUTTON_BG,
        paddingHorizontal: 10,
        paddingVertical: 5,
        borderRadius: 5,
    },
    logoutButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontWeight: 'bold',
        fontSize: 14,
    },
});