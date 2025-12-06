import { MaterialIcons } from '@expo/vector-icons';
import { Link, Stack, useFocusEffect } from 'expo-router';
import React, { useCallback, useMemo, useState } from 'react'; // ⬅️ Importamos React y useMemo
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { COLORS } from '@/constants/colors'; // ⬅️ Importamos COLORS
import { guardarClientes, obtenerClientes } from '../../utils/storage';

// ----------------------------------------------------
// ✅ OPTIMIZACIÓN: Memoizar el componente de la fila
// ----------------------------------------------------
const ArchivadosItem = React.memo(({ item, onRestore, onDelete }) => (
    <View style={styles.listItemContainer}>
        <Link 
            href={{ pathname: '/detalle-cliente', params: { id: item.id } }}
            asChild
        >
            <TouchableOpacity style={styles.listItemContent}>
                <Text style={styles.itemName}>{item.nombre}</Text>
                <Text style={styles.listText}>Expediente: {item.expediente}</Text>
                <Text style={styles.listText}>Tipo: {item.tipo}</Text>
            </TouchableOpacity>
        </Link>

        {/* Botón de Restaurar */}
        <TouchableOpacity 
            style={styles.restoreButton}
            onPress={() => onRestore(item.id)}
        >
            <MaterialIcons name="unarchive" size={24} color={COLORS.TEXT_LIGHT} />
        </TouchableOpacity>

        {/* Botón de Eliminar */}
        <TouchableOpacity 
            style={styles.deleteButton}
            onPress={() => onDelete(item.id)}
        >
            <MaterialIcons name="delete" size={24} color={COLORS.TEXT_LIGHT} />
        </TouchableOpacity>
    </View>
));


export default function ClientesArchivados() {
    const [clientes, setClientes] = useState([]);
    const [searchTerm, setSearchTerm] = useState(''); 
    const [allArchivedClients, setAllArchivedClients] = useState([]); 

    // Función para obtener y establecer los clientes archivados
    const fetchData = useCallback(async () => {
        const data = await obtenerClientes();
        const archivados = data.filter(c => c.isArchived); 
        setAllArchivedClients(archivados);
        setClientes(archivados); 
    }, []);

    useFocusEffect(
        useCallback(() => {
            fetchData();
            return () => {};
        }, [fetchData])
    );

    // ----------------------------------------------------
    // ✅ OPTIMIZACIÓN: Memoizar las funciones de manipulación
    // ----------------------------------------------------
    const handleRestore = useCallback(async (id) => {
        const currentClientes = await obtenerClientes();
        const updatedClientes = currentClientes.map(c => 
            c.id === id ? { ...c, isArchived: false } : c
        );
        await guardarClientes(updatedClientes);
        fetchData(); 
    }, [fetchData]);

    const handleDelete = useCallback((id) => {
        Alert.alert(
            "Confirmar Eliminación",
            "¿Estás seguro de que deseas eliminar permanentemente este cliente?",
            [
                { text: "Cancelar", style: "cancel" },
                { 
                    text: "Eliminar", 
                    style: "destructive", 
                    onPress: async () => {
                        const currentClientes = await obtenerClientes();
                        const updatedClientes = currentClientes.filter(c => c.id !== id);
                        await guardarClientes(updatedClientes);
                        fetchData();
                    }
                }
            ]
        );
    }, [fetchData]);


    // Lógica de Filtrado (usa useMemo - ya optimizado)
    const filteredClientes = useMemo(() => {
        if (!searchTerm.trim()) {
            return allArchivedClients;
        }

        const lowerCaseSearch = searchTerm.toLowerCase().trim();

        return allArchivedClients.filter(cliente => (
            cliente.nombre.toLowerCase().includes(lowerCaseSearch) ||
            cliente.expediente.toLowerCase().includes(lowerCaseSearch)
        ));
    }, [searchTerm, allArchivedClients]);


    // ----------------------------------------------------
    // ✅ OPTIMIZACIÓN: Memoizar la función renderItem
    // ----------------------------------------------------
    const renderClienteItem = useCallback(({ item }) => (
        <ArchivadosItem 
            item={item} 
            onRestore={handleRestore} 
            onDelete={handleDelete}
        />
    ), [handleRestore, handleDelete]); 

    return (
        <View style={styles.container}>
            <Stack.Screen 
                options={{ 
                    title: 'Clientes Archivados',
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
                Clientes Archivados ({filteredClientes.length})
            </Text>

            <FlatList
                data={filteredClientes}
                keyExtractor={(item) => item.id.toString()}
                renderItem={renderClienteItem}
                initialNumToRender={10} 
                maxToRenderPerBatch={5}
                windowSize={21}
                ListEmptyComponent={() => <Text style={styles.emptyText}>No se encontraron clientes archivados.</Text>}
            />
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
    headerTitle: {
        fontSize: 24, 
        fontWeight: 'bold', 
        marginBottom: 15,
        color: COLORS.ACCENT_GOLD, 
    },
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
    // --- ESTILOS DE LA FILA (CONTAINER) ---
    listItemContainer: {
        flexDirection: 'row', 
        marginBottom: 10,
        borderRadius: 8,
        overflow: 'hidden', 
        alignItems: 'stretch', 
        backgroundColor: COLORS.ARCHIVED_CARD_BG, 
        borderLeftWidth: 4, 
        borderLeftColor: COLORS.ARCHIVED_ACCENT, 
    },

    // --- ESTILOS DEL CONTENIDO DEL CLIENTE (LINK) ---
    listItemContent: {
        flex: 1, 
        padding: 10, 
        paddingRight: 15, 
        justifyContent: 'center',
    },
    itemName: {
        fontWeight: 'bold',
        fontSize: 18,
        marginBottom: 5,
        color: COLORS.ARCHIVED_ACCENT, 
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
    // --- ESTILOS DE LOS BOTONES DE ACCIÓN ---
    restoreButton: {
        backgroundColor: COLORS.BUTTON_BG, 
        paddingHorizontal: 8, 
        paddingVertical: 5,  
        justifyContent: 'center', 
        alignItems: 'center',
        width: 70, 
    },
    deleteButton: {
        backgroundColor: COLORS.DELETE_BUTTON,
        paddingHorizontal: 8, 
        paddingVertical: 5,  
        justifyContent: 'center', 
        alignItems: 'center',
        width: 70, 
    },
});