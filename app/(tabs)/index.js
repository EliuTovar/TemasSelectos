import { Link, Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react'; // ⬅️ Importamos React
import {
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { COLORS } from '@/constants/colors'; // ⬅️ Importamos COLORS
import { useAuth } from '../../hooks/useAuth';
import { obtenerClientes } from '../../utils/storage';

// ----------------------------------------------------
// ✅ OPTIMIZACIÓN: Memoizar el componente de la fila para FlatList
// ----------------------------------------------------
const ClienteItem = React.memo(({ item }) => (
    <Link 
        href={{ pathname: '/detalle-cliente', params: { id: item.id } }}
        asChild
    >
        <TouchableOpacity style={styles.listItem}>
            <Text style={styles.itemName}>{item.nombre}</Text>
            <Text style={styles.listText}>Expediente: {item.expediente}</Text>
        </TouchableOpacity>
    </Link>
));

export default function ListaClientes() {
    const [clientes, setClientes] = useState([]);
    const [searchTerm, setSearchTerm] = useState(''); 
    const [allActiveClients, setAllActiveClients] = useState([]); 

    const { logout } = useAuth(); // Se mantiene aunque no se use aquí

    // Cargar la lista completa de clientes activos
    useFocusEffect(
        useCallback(() => {
            const fetchData = async () => {
                const data = await obtenerClientes();
                const activos = data.filter(c => !c.isArchived);
                
                setAllActiveClients(activos);
                setClientes(activos); 
            };
            fetchData();
            
            return () => {};
        }, [])
    );

    // Lógica de Filtrado (usa useMemo - ya optimizado)
    const filteredClientes = useMemo(() => {
        if (!searchTerm.trim()) {
            return allActiveClients;
        }

        const lowerCaseSearch = searchTerm.toLowerCase().trim();

        return allActiveClients.filter(cliente => (
            cliente.nombre.toLowerCase().includes(lowerCaseSearch) ||
            cliente.expediente.toLowerCase().includes(lowerCaseSearch)
        ));
    }, [searchTerm, allActiveClients]);

    // ----------------------------------------------------
    // ✅ OPTIMIZACIÓN: Memoizar la función renderItem para FlatList
    // ----------------------------------------------------
    const renderClienteItem = useCallback(({ item }) => (
        <ClienteItem item={item} />
    ), []); // Dependencias vacías

    return (
        <View style={styles.container}>
            <Stack.Screen 
                options={{ 
                    title: 'Clientes',
                    // Hereda headerRight de (tabs)/_layout.js
                }}
            />

            <TextInput
                style={styles.searchInput}
                placeholder="Buscar por Nombre o Expediente..."
                placeholderTextColor="#999"
                value={searchTerm}
                onChangeText={setSearchTerm}
            />

            <Text style={styles.headerTitle}>
                Clientes Activos ({filteredClientes.length})
            </Text>

            <FlatList
                data={filteredClientes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderClienteItem} // Usamos la función memoizada
                initialNumToRender={10} 
                maxToRenderPerBatch={5}
                windowSize={21}
                ListEmptyComponent={() => <Text style={styles.emptyText}>No se encontraron clientes.</Text>}
            />

            <Link href="/editar-cliente" asChild>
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
        backgroundColor: COLORS.BACKGROUND_DARK, // Fondo explícito
    },
    // ... (El resto de tus estilos, asegurando usar COLORS importado)
    searchInput: {
        height: 50,
        backgroundColor: COLORS.INPUT_BG,
        color: COLORS.INPUT_TEXT,
        paddingHorizontal: 15,
        borderRadius: 8,
        fontSize: 16,
        borderWidth: 1,
        borderColor: COLORS.INPUT_BORDER,
        marginBottom: 15, 
    },
    headerTitle: {
        fontSize: 24, 
        fontWeight: 'bold', 
        marginBottom: 15,
        color: COLORS.ACCENT_GOLD, 
    },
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
    },
    addButtonContainer: {
        backgroundColor: COLORS.BUTTON_BG,
        padding: 15,
        borderRadius: 8,
        marginTop: 20,
        alignItems: 'center',
    },
    addButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 18,
        fontWeight: 'bold',
    },
});