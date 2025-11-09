import { Stack, useLocalSearchParams, useRouter } from 'expo-router';
import { useEffect, useState } from 'react';
import {
    Alert,
    KeyboardAvoidingView,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View,
} from 'react-native';

import { guardarClientes, obtenerClientes } from '../utils/storage';

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', 
    TEXT_LIGHT: '#ccb886ff',     
    ACCENT_GOLD: '#b8860b',    
    CARD_BG: '#333333',        
    INPUT_BG: '#444444',        
    INPUT_TEXT: '#ccb886ff',     
    INPUT_BORDER: '#684a0c',   
    BUTTON_BG: '#684a0c',      
    BUTTON_TEXT: '#ccb886ff',    
    STATUS_PAID: '#28a745',    
    STATUS_PENDING: '#dc3545', 
    STATUS_ARCHIVED: '#6c757d',
};

export default function DetalleCliente() {
    const { id } = useLocalSearchParams();
    const router = useRouter();

    const [cliente, setCliente] = useState(null);
    const [monto, setMonto] = useState('');
    const [fechaPago, setFechaPago] = useState(new Date().toLocaleDateString('es-ES')); 

    const cargarCliente = async () => {
        const lista = await obtenerClientes();
        const encontrado = lista.find((c) => c.id === Number(id)); 

        if (encontrado && encontrado.isArchived === undefined) {
            encontrado.isArchived = false;
        }

        setCliente(encontrado);
    };

    useEffect(() => {
        cargarCliente();
    }, [id]);

    const agregarPago = async () => {
        if (!cliente || !monto || isNaN(parseFloat(monto)) || !fechaPago.trim()) {
            Alert.alert("Error", "Ingrese un monto válido y una fecha.");
            return;
        } 

        const montoFloat = parseFloat(monto);
        const clientes = await obtenerClientes();
        const idx = clientes.findIndex((c) => c.id === cliente.id);

        if (idx === -1) {
            Alert.alert("Error", "No se encontró el cliente.");
            return;
        }

        const nuevoPago = {
            fecha: fechaPago.trim(),
            monto: montoFloat,
        };

        clientes[idx].pagos.push(nuevoPago);
        await guardarClientes(clientes);

        setCliente({...cliente, pagos: [...cliente.pagos, nuevoPago]});
        setMonto('');
        setFechaPago(new Date().toLocaleDateString('es-ES'));
    };

    const handleArchive = (archive = true) => {
        // ... [Lógica de Archivar/Restaurar] ...
         if (!cliente) return;

        const message = archive 
            ? "¿Está seguro de que desea archivar este cliente liquidado? Desaparecerá de la lista principal."
            : "¿Está seguro de que desea restaurar este cliente a la lista principal?";
        
        Alert.alert(
            archive ? "Confirmar Archivo" : "Confirmar Desarchivo",
            message,
            [
                { text: "Cancelar", style: "cancel" },
                {
                    text: archive ? "Archivar" : "Restaurar",
                    onPress: async () => { 
                        try {
                            const clientes = await obtenerClientes();
                            const idx = clientes.findIndex((c) => c.id === cliente.id);
                            
                            if (idx === -1) return Alert.alert("Error", "Cliente no encontrado.");

                            clientes[idx].isArchived = archive;
                            await guardarClientes(clientes);

                            router.replace(archive ? '/(tabs)/' : '/(tabs)/archivados');
                        } catch (e) {
                            Alert.alert("Error del Sistema", `Fallo al procesar archivo: ${e.message}`);
                        }
                    },
                },
            ]
        );
    };

    if (!cliente) {
        return <Text style={styles.loading}>Cargando datos del cliente...</Text>;
    }

    const totalPagado = cliente.pagos.reduce((acc, p) => acc + p.monto, 0);
    const pendiente = cliente.costo_total - totalPagado;
    const isLiquidado = pendiente <= 0;
    const saldoPendienteStyle = pendiente > 0 ? styles.pendiente : styles.pagado;

    return (
        <>
            <Stack.Screen options={{ title: cliente.nombre }} />
            
            {/* 💡 KeyboardAvoidingView para evitar que el teclado oculte los inputs */}
            <KeyboardAvoidingView 
                style={styles.keyboardView}
                behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
                keyboardVerticalOffset={60}
            >
                <ScrollView 
                    contentContainerStyle={styles.scrollContainer}
                    keyboardShouldPersistTaps="handled" 
                >
                    <View style={styles.container}>
                        
                        {/* Detalles del Cliente */}
                        <View style={styles.card}>
                            <Text style={styles.nameHeader}>{cliente.nombre}</Text>
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Expediente:</Text>
                                <Text style={styles.infoValue}>{cliente.expediente}</Text>
                            </View>
                            {/* ... [Otros detalles] ... */}
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Juzgado:</Text>
                                <Text style={styles.infoValue}>{cliente.juzgado}</Text>
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Tipo de Asunto:</Text>
                                <Text style={styles.infoValue}>{cliente.tipo_asunto}</Text>
                            </View>
                            <View style={styles.totalRow}>
                                <Text style={styles.costoTotal}>Costo Total:</Text>
                                <Text style={styles.costoTotalValue}>${cliente.costo_total.toFixed(2)}</Text>
                            </View>
                        </View>
                        
                        {/* Saldo y Estado */}
                        <View style={styles.saldoCard}>
                            {cliente.isArchived && <Text style={styles.archivedTag}>ESTE CLIENTE ESTÁ ARCHIVADO</Text>}
                            <Text style={styles.totalPagadoText}>Total Abonado: ${totalPagado.toFixed(2)}</Text>
                            <Text style={[styles.saldo, saldoPendienteStyle]}>
                                Saldo Pendiente: ${pendiente.toFixed(2)}
                            </Text>
                        </View>

                        {/* Pagos Realizados */}
                        <View style={styles.card}>
                            <Text style={styles.sectionHeader}>Historial de Pagos</Text>
                            <View style={styles.paymentList}>
                                {cliente.pagos.length === 0 ? (
                                    <Text style={styles.noPayments}>No hay pagos registrados.</Text>
                                ) : (
                                    cliente.pagos.map((item, index) => (
                                        <View key={index.toString()} style={styles.paymentItem}>
                                            <Text style={styles.paymentDate}>{item.fecha}</Text>
                                            <Text style={styles.paymentAmount}>${item.monto.toFixed(2)}</Text>
                                        </View>
                                    ))
                                )}
                            </View>
                        </View>

                        {/* Formulario Agregar Pago */}
                        {!cliente.isArchived && (
                            <View style={styles.addPaymentContainer}>
                                <Text style={styles.sectionHeader}>Registrar Nuevo Abono</Text>
                                
                                <Text style={styles.paymentLabel}>Fecha del Pago (ej: DD/MM/AAAA)</Text>
                                <TextInput
                                    placeholder="Fecha"
                                    placeholderTextColor={COLORS.INPUT_TEXT}
                                    value={fechaPago}
                                    onChangeText={setFechaPago}
                                    keyboardType="default"
                                    style={styles.paymentInput}
                                />
                                
                                <Text style={styles.paymentLabel}>Monto del abono</Text>
                                <TextInput
                                    placeholder="Monto del abono"
                                    placeholderTextColor={COLORS.INPUT_TEXT}
                                    value={monto}
                                    onChangeText={setMonto}
                                    keyboardType="numeric"
                                    style={styles.paymentInput}
                                />
                                
                                <TouchableOpacity 
                                    style={[
                                        styles.addButton, 
                                        { opacity: isLiquidado || !monto || !fechaPago ? 0.6 : 1 }
                                    ]}
                                    onPress={agregarPago} 
                                    disabled={isLiquidado || !monto || !fechaPago}
                                >
                                    <Text style={styles.addButtonText}>AGREGAR PAGO</Text>
                                </TouchableOpacity>

                                {isLiquidado && <Text style={styles.pagadoMensaje}>¡Asunto liquidado!</Text>}
                            </View>
                        )}

                        {/* Botón de Archivar/Restaurar */}
                        <View style={styles.archiveButtonContainer}>
                            {cliente.isArchived ? (
                                <TouchableOpacity 
                                    style={styles.restoreButton}
                                    onPress={() => handleArchive(false)}
                                >
                                    <Text style={styles.archiveButtonText}>RESTAURAR CLIENTE</Text>
                                </TouchableOpacity>
                            ) : (
                                <TouchableOpacity 
                                    style={[
                                        styles.archiveButton, 
                                        { opacity: isLiquidado ? 1 : 0.6 }
                                    ]}
                                    onPress={() => handleArchive(true)} 
                                    disabled={!isLiquidado}
                                >
                                    <Text style={styles.archiveButtonText}>
                                        {isLiquidado ? "ARCHIVAR CLIENTE (LIQUIDADO)" : "PENDIENTE PARA ARCHIVO"}
                                    </Text>
                                </TouchableOpacity>
                            )}
                        </View>
                    </View>
                </ScrollView>
            </KeyboardAvoidingView>
        </>
    );
}

const styles = StyleSheet.create({
    keyboardView: {
        flex: 1, 
        backgroundColor: COLORS.BACKGROUND_DARK,
    },
    scrollContainer: { 
        flexGrow: 1,
    },
    container: { 
        flex: 1, 
        padding: 15, 
        backgroundColor: COLORS.BACKGROUND_DARK, 
    },
    loading: { 
        flex: 1, 
        textAlign: 'center', 
        marginTop: 50,
        color: COLORS.TEXT_LIGHT,
    },
    card: {
        backgroundColor: COLORS.CARD_BG,
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        borderLeftWidth: 3,
        borderLeftColor: COLORS.ACCENT_GOLD,
    },
    saldoCard: {
        backgroundColor: COLORS.CARD_BG,
        borderRadius: 10,
        padding: 15,
        marginBottom: 15,
        alignItems: 'center',
        borderLeftWidth: 3,
        borderLeftColor: COLORS.ACCENT_GOLD,
    },
    nameHeader: { 
        fontSize: 22, 
        fontWeight: 'bold', 
        marginBottom: 15, 
        color: COLORS.ACCENT_GOLD, 
        textAlign: 'center',
        paddingBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT_BORDER,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginBottom: 5,
    },
    infoLabel: {
        fontSize: 16, 
        color: COLORS.TEXT_LIGHT,
    },
    infoValue: {
        fontSize: 16,
        fontWeight: '500',
        color: COLORS.TEXT_LIGHT,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        marginTop: 10,
        paddingTop: 8,
        borderTopWidth: 1,
        borderTopColor: COLORS.INPUT_BORDER,
    },
    costoTotal: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: COLORS.TEXT_LIGHT, 
    },
    costoTotalValue: {
        fontSize: 18,
        fontWeight: 'bold',
        color: COLORS.ACCENT_GOLD, 
    },
    sectionHeader: { 
        fontSize: 18, 
        fontWeight: 'bold', 
        color: COLORS.ACCENT_GOLD, 
        marginBottom: 10,
        textAlign: 'center',
    },
    archivedTag: { 
        color: COLORS.STATUS_ARCHIVED, 
        fontWeight: 'bold', 
        fontSize: 14, 
        marginTop: 5, 
        marginBottom: 10,
        backgroundColor: '#111',
        padding: 5,
        borderRadius: 5,
    },
    totalPagadoText: {
        fontSize: 16,
        color: COLORS.TEXT_LIGHT,
        marginBottom: 5,
    },
    saldo: { 
        fontSize: 20, 
        fontWeight: 'bold', 
        marginTop: 5, 
    },
    pendiente: { 
        color: COLORS.STATUS_PENDING, 
    },
    pagado: { 
        color: COLORS.STATUS_PAID, 
    },
    pagadoMensaje: { 
        color: COLORS.STATUS_PAID, 
        textAlign: 'center', 
        marginTop: 15, 
        fontWeight: 'bold',
        fontSize: 16,
    },
    paymentList: {
        marginTop: 5,
    },
    paymentItem: { 
        flexDirection: 'row', 
        justifyContent: 'space-between', 
        paddingVertical: 10, 
        borderBottomWidth: 1, 
        borderBottomColor: COLORS.INPUT_BORDER, 
    },
    paymentDate: { 
        fontSize: 15,
        color: COLORS.TEXT_LIGHT,
    },
    paymentAmount: { 
        fontWeight: 'bold', 
        color: COLORS.ACCENT_GOLD, 
    },
    noPayments: { 
        fontStyle: 'italic', 
        color: '#999', 
        textAlign: 'center', 
        marginTop: 10 
    },
    addPaymentContainer: { 
        marginTop: 15, 
        padding: 15, 
        backgroundColor: COLORS.CARD_BG, 
        borderRadius: 10,
        marginBottom: 15,
    },
    paymentLabel: { 
        fontSize: 16,
        color: COLORS.TEXT_LIGHT,
        marginBottom: 4,
        marginTop: 8,
        fontWeight: '500',
    },
    paymentInput: { 
        borderWidth: 1, 
        borderColor: COLORS.INPUT_BORDER, 
        backgroundColor: COLORS.INPUT_BG,
        color: COLORS.INPUT_TEXT,
        padding: 10, 
        borderRadius: 5, 
        marginBottom: 5,
        fontSize: 16,
        height: 45,
    },
    addButton: {
        backgroundColor: COLORS.BUTTON_BG,
        padding: 12,
        borderRadius: 5,
        marginTop: 15,
        alignItems: 'center',
    },
    addButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 16,
        fontWeight: 'bold',
    },
    archiveButtonContainer: { 
        marginTop: 10, 
        paddingTop: 10, 
    },
    archiveButton: { 
        backgroundColor: 'darkorange', 
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
        marginBottom: 10,
    },
    restoreButton: { 
        backgroundColor: COLORS.STATUS_PAID, 
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
        marginBottom: 10,
    },
    archiveButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 16,
        fontWeight: 'bold',
    }
});