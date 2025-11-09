import { MaterialIcons } from '@expo/vector-icons';
import { Link, Stack, useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';
import {
    Alert,
    FlatList,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

import { guardarClientes, obtenerClientes } from '../../utils/storage';

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', 
    TEXT_LIGHT: '#ffffff',     
    ACCENT_GOLD: '#b8860b',    
    ARCHIVED_CARD_BG: '#282828',
    ARCHIVED_ACCENT: '#6c757d', 
    DELETE_BUTTON: '#dc3545', // Rojo para la acción peligrosa
};

export default function ClientesArchivados() {
    const [clientes, setClientes] = useState([]);

    const fetchData = async () => {
        const data = await obtenerClientes();
        const archivados = data.filter(c => c.isArchived); 
        setClientes(archivados);
    };

    useFocusEffect(
        useCallback(() => {
            fetchData();
            return () => {};
        }, [])
    );

    // ... [Lógica de handleDeleteCliente y confirmDelete sin cambios] ...
    const handleDeleteCliente = (clienteId, clienteNombre) => {
        Alert.alert(
            "Confirmar Eliminación",
            `¿Está ABSOLUTAMENTE seguro de que desea eliminar a "${clienteNombre}"? Esta acción no se puede deshacer.`,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: "ELIMINAR PERMANENTEMENTE",
                    style: "destructive",
                    onPress: () => confirmDelete(clienteId, clienteNombre),
                },
            ]
        );
    };

    const confirmDelete = async (clienteId, clienteNombre) => {
        try {
            const clientesActuales = await obtenerClientes();
            const nuevaLista = clientesActuales.filter(c => c.id !== clienteId);
            
            await guardarClientes(nuevaLista);
            await fetchData(); 

            Alert.alert("Éxito", `El cliente "${clienteNombre}" ha sido eliminado permanentemente.`);
        } catch (error) {
            Alert.alert("Error", "No se pudo eliminar el cliente.");
        }
    };
    
    return (
        <View style={styles.container}>
            <Stack.Screen
                options={{
                    title: 'Clientes Archivados', 
                }}
            />
            
            <Text style={styles.headerTitle}>
                Clientes Archivados ({clientes.length})
            </Text>

            <FlatList
                data={clientes}
                keyExtractor={(item) => item.id.toString()} 
                renderItem={({ item }) => (
                    // 1. Contenedor principal de la fila: listItemContainer
                    <View style={styles.listItemContainer}>
                        
                        {/* 2. Contenido del cliente (Área de toque grande) */}
                        <Link 
                            href={{ pathname: '/detalle-cliente', params: { id: item.id } }}
                            asChild
                        >
                            <TouchableOpacity style={styles.listItemContent}>
                                <View style={styles.contentDetails}>
                                    <Text style={styles.itemName}>{item.nombre}</Text>
                                    <Text style={styles.expedienteText}>Expediente: {item.expediente}</Text>
                                    <Text style={styles.archivedTag}>ARCHIVADO</Text>
                                </View>
                            </TouchableOpacity>
                        </Link>

                        {/* 3. Botón de Borrado Definitivo (Columna independiente a la derecha) */}
                        <TouchableOpacity
                            style={styles.deleteButton}
                            onPress={() => handleDeleteCliente(item.id, item.nombre)}
                        >
                            <MaterialIcons name="delete-forever" size={20} color={COLORS.TEXT_LIGHT} />
                            <Text style={styles.deleteButtonText}>Eliminar</Text>
                        </TouchableOpacity>
                    </View>
                )}
                ListEmptyComponent={<Text style={styles.emptyText}>No hay clientes archivados.</Text>}
            />
        </View>
    );
}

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
    
    // --- ESTILOS DE LA FILA (CONTAINER) ---
    listItemContainer: {
        flexDirection: 'row', // Permite que los hijos (Link y Button) se coloquen lado a lado
        marginBottom: 10,
        borderRadius: 8,
        overflow: 'hidden', 
        alignItems: 'stretch', // Asegura que ambos hijos tengan la misma altura
        backgroundColor: COLORS.ARCHIVED_CARD_BG, // Aplicamos el color de fondo aquí
        borderLeftWidth: 4, 
        borderLeftColor: COLORS.ARCHIVED_ACCENT, 
    },

    // --- ESTILOS DEL CONTENIDO DEL CLIENTE (LINK) ---
    listItemContent: {
        flex: 1, // 👈 Ocupa todo el espacio horizontal restante
        padding: 10, 
        paddingRight: 15, // Espacio extra para que el texto no se pegue al botón
        justifyContent: 'center',
    },
    
    // --- ESTILOS DEL BOTÓN DE ELIMINAR (COLUMNA DERECHA) ---
    deleteButton: {
        backgroundColor: COLORS.DELETE_BUTTON,
        paddingHorizontal: 8, // Ajuste horizontal
        paddingVertical: 5,   // Ajuste vertical
        justifyContent: 'center', // Centra el contenido verticalmente
        alignItems: 'center',
        width: 70, // Ancho fijo para la columna del botón
    },
    deleteButtonText: {
        color: COLORS.TEXT_LIGHT,
        fontWeight: 'bold',
        fontSize: 10, 
        marginTop: 3, 
    },
    
    // Estilos de texto
    contentDetails: {
        // Contenedor para aplicar el borde lateral visualmente
        // Si ya está aplicado al listItemContainer, este es solo un contenedor lógico
    },
    itemName: {
        fontWeight: 'bold',
        fontSize: 18,
        color: COLORS.TEXT_LIGHT, 
    },
    expedienteText: {
        fontSize: 14,
        color: '#ccc', 
        marginTop: 3,
    },
    archivedTag: {
        color: COLORS.ARCHIVED_ACCENT,
        fontWeight: 'bold',
        fontSize: 12,
        marginTop: 5,
    },
    emptyText: {
        textAlign: 'center',
        marginTop: 40,
        color: '#999',
        fontStyle: 'italic',
        fontSize: 16,
    }
});