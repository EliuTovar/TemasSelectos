import { useAuth } from '@/hooks/useAuth'; // Asegúrate de que esta ruta sea correcta
import { MaterialIcons } from '@expo/vector-icons';
import { Tabs, router } from 'expo-router'; // Importar 'router' para la navegación
import { StyleSheet, Text, TouchableOpacity } from 'react-native'; // Importar componentes de RN

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', // Fondo principal oscuro
    ACCENT_GOLD: '#b8860b',    // Dorado/Ocre para iconos y texto activo
    TAB_BAR_BG: '#333333',     // Fondo de la barra de pestañas
    INACTIVE_ICON: '#999999',  // Iconos inactivos en gris claro
    BUTTON_BG: '#684a0c',      // Fondo del botón Salir (marrón oscuro/dorado opaco)
    BUTTON_TEXT: '#ffffff',    // Texto del botón Salir
    TAB_BAR_BG: '#333333',     
    BACKGROUND_DARK: '#1e1e1e',
};

export default function TabsLayout() {
    const { logout } = useAuth(); // Obtener función de cerrar sesión
    
    // Manejador para cerrar sesión
    const handleLogout = async () => {
        await logout();
        router.replace('/login');
    };

    return (
        <Tabs
            screenOptions={{
                // 🚨 HEADER VISIBLE: Se cambia a true para mostrar el header y el botón Salir.
                
                headerShown: true, 
                
                // 🌟 ESTILOS GLOBALES DE HEADER (Para que coincida con el tema oscuro/dorado)
                headerStyle: {
                    backgroundColor: COLORS.BACKGROUND_DARK, 
                },
                headerTintColor: COLORS.ACCENT_GOLD, // Color del texto del título y botón de retroceso (si existiera)
                headerTitleStyle: {
                    fontWeight: 'bold',
                },
                
                // 🚀 BOTÓN SALIR (Aparece en todas las pantallas de Tabs)
                headerRight: () => (
                    <TouchableOpacity 
                        onPress={handleLogout} 
                        style={styles.logoutButton}
                    >
                        <Text style={styles.logoutButtonText}>Salir</Text>
                    </TouchableOpacity>
                ),

                // 🌟 ESTILOS DE LA BARRA DE PESTAÑAS 🌟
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
                    // title: 'Activos', // El título 'Clientes Activos' se define en index.js
                    title: '', // Dejar en blanco para que el título lo defina la pantalla interna (index.js)
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons name="person-outline" size={26} color={color} />
                    ),
                }}
            />
            <Tabs.Screen
                name="archivados"
                options={{
                    title: 'Archivados', // El título 'Clientes Archivados' se define en archivados.js
                    tabBarIcon: ({ color }) => (
                        <MaterialIcons name="archive" size={26} color={color} />
                    ),
                }}
            />
        </Tabs>
    );
}

const styles = StyleSheet.create({
    // 🌟 ESTILOS DEL BOTÓN 'SALIR'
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