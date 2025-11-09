import { Link, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useMemo, useState } from 'react'; // 👈 Importamos useMemo
import {
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { useAuth } from '../../hooks/useAuth';
import { obtenerClientes } from '../../utils/storage';

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', 
    TEXT_LIGHT: '#ffffff',     // Usaremos blanco puro para el texto de la lista
    ACCENT_GOLD: '#b8860b',    
    CARD_BG: '#333333',        
    INPUT_BG: '#444444',       // Fondo de input ligeramente más claro que el fondo
    INPUT_TEXT: '#ffffff',     // Texto de input blanco
    INPUT_BORDER: '#684a0c',   // Borde del input en dorado opaco
    BUTTON_BG: '#684a0c',      
    BUTTON_TEXT: '#ffffff',    
};

export default function ListaClientes() {
    const [clientes, setClientes] = useState([]);
    const [searchTerm, setSearchTerm] = useState(''); // 👈 Nuevo estado para el término de búsqueda
    const [allActiveClients, setAllActiveClients] = useState([]); // 👈 Nuevo estado para guardar la lista completa

    const { logout } = useAuth();

    // 1. Cargar la lista completa de clientes activos
    useFocusEffect(
        useCallback(() => {
            const fetchData = async () => {
                const data = await obtenerClientes();
                const activos = data.filter(c => !c.isArchived);
                
                // Guardamos la lista completa y la lista inicial de clientes (que será filtrada)
                setAllActiveClients(activos);
                setClientes(activos); 
            };
            fetchData();
            
            return () => {};
        }, [])
    );

    // 2. Lógica de Filtrado (usando useMemo para optimizar el rendimiento)
    const filteredClientes = useMemo(() => {
        if (!searchTerm.trim()) {
            return allActiveClients; // Si el campo está vacío, mostramos todos
        }

        const lowerCaseSearch = searchTerm.toLowerCase().trim();

        return allActiveClients.filter(cliente => (
            // Filtramos por nombre O por número de expediente
            cliente.nombre.toLowerCase().includes(lowerCaseSearch) ||
            cliente.expediente.toLowerCase().includes(lowerCaseSearch)
        ));
    }, [searchTerm, allActiveClients]);

    // Componente para renderizar cada cliente en la lista
    const renderClienteItem = ({ item }) => (
        <Link 
            href={{ pathname: '/detalle-cliente', params: { id: item.id } }}
            asChild
        >
            <TouchableOpacity style={styles.listItem}>
                <Text style={styles.itemName}>{item.nombre}</Text>
                <Text style={styles.listText}>Expediente: {item.expediente}</Text>
            </TouchableOpacity>
        </Link>
    );

    return (
        <View style={styles.container}>
            
            <Stack.Screen
                options={{
                    title: 'Clientes Activos',
                }}
            />
            
            <Text style={styles.headerTitle}>
                Clientes Activos ({filteredClientes.length})
            </Text>

            {/* 🔍 BARRA DE BÚSQUEDA 🔍 */}
            <TextInput
                style={styles.searchInput}
                placeholder="Buscar cliente por Nombre o Expediente..."
                placeholderTextColor="#999"
                value={searchTerm}
                onChangeText={setSearchTerm} // Al cambiar el texto, se actualiza el estado y se activa useMemo
            />

            <FlatList
                data={filteredClientes} // 👈 Usamos la lista filtrada
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderClienteItem}
                ListEmptyComponent={<Text style={styles.emptyText}>No se encontraron clientes.</Text>}
            />

            <Link href="/agregar-cliente" asChild>
                <TouchableOpacity style={styles.addButtonContainer}>
                    <Text style={styles.addButtonText}>Agregar Cliente</Text>
                </TouchableOpacity>
            </Link>

        </View>
    );
}

// --- Estilos ---
const styles = StyleSheet.create({
    container: {
        flex: 1, 
        padding: 20,
        backgroundColor: COLORS.BACKGROUND_DARK, 
    },
    
    // 🔍 ESTILO DE LA BARRA DE BÚSQUEDA 🔍
    searchInput: {
        height: 50,
        backgroundColor: COLORS.INPUT_BG,
        color: COLORS.INPUT_TEXT,
        paddingHorizontal: 15,
        borderRadius: 8,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.INPUT_BORDER,
        marginBottom: 15, // Espacio antes de la lista
    },
    
    // ESTILOS DEL HEADER INTERNO (Contador de Clientes)
    headerTitle: {
        fontSize: 24, 
        fontWeight: 'bold', 
        marginBottom: 15,
        color: COLORS.ACCENT_GOLD, 
    },
    
    // ESTILOS DE LA LISTA DE ITEMS (Tarjetas)
    listItem: {
        backgroundColor: COLORS.CARD_BG, 
        padding: 15,
        borderRadius: 8,
        marginBottom: 10,
        borderLeftWidth: 4, 
        borderLeftColor: COLORS.ACCENT_GOLD,
    },
    itemName: {
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 5,
        color: COLORS.ACCENT_GOLD, 
    },
    listText: {
        color: COLORS.TEXT_LIGHT, 
        fontSize: 14,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#999', 
        fontStyle: 'italic',
        fontSize: 16,
    },
    
    // ESTILOS DEL BOTÓN 'AGREGAR CLIENTE'
    addButtonContainer: {
        marginTop: 20,
        borderRadius: 5, 
        backgroundColor: COLORS.BUTTON_BG,
        padding: 18, 
        alignItems: 'center',
    },
    addButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 18,
        fontWeight: 'bold',
    }
});