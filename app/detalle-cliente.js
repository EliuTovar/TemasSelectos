import { MaterialIcons } from '@expo/vector-icons';
import {
    Stack,
    useFocusEffect // 💡 NUEVO: Importación para recargar la data
    ,



    useLocalSearchParams,
    useRouter
} from 'expo-router';
import { useCallback, useMemo, useState } from 'react'; // 💡 Importar useCallback
import {
    Alert,
    KeyboardAvoidingView,
    Linking,
    Platform,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

import { DEFAULT_USER } from '@/constants/auth'; // ⬅️ NUEVO: Importación del usuario (Lic. Lizbeth Tovar)
import { guardarClientes, obtenerClientes } from '../utils/storage';

// 🎨 Definición de colores clave
const COLORS = {
    BACKGROUND_DARK: '#1e1e1e', 
    TEXT_LIGHT: '#ffffff',     
    ACCENT_GOLD: '#b8860b',    
    CARD_BG: '#333333',        
    INPUT_BG: '#444444',        
    INPUT_TEXT: '#ffffff',     
    INPUT_BORDER: '#684a0c',   
    BUTTON_BG: '#684a0c',      
    BUTTON_TEXT: '#ffffff',    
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

        if (encontrado) {
            encontrado.isArchived = encontrado.isArchived ?? false;
            encontrado.costo_total = encontrado.costo_total ?? encontrado.costo ?? 0; 
            encontrado.pagos = encontrado.pagos ?? []; 
            encontrado.telefono = encontrado.telefono ?? ''; 
        }

        setCliente(encontrado);
    };

    // ✅ CORRECCIÓN: useFocusEffect recarga la data cada vez que la pantalla está en foco.
    useFocusEffect(
        useCallback(() => {
            cargarCliente();
            return () => {};
        }, [id])
    );

    // 📝 FUNCIÓN DE MENSAJE FORMAL ACTUALIZADA
    const enviarComprobanteWhatsapp = (pagoMonto, clienteData, totalPagadoActualizado, saldoPendienteActualizado) => {
        const telefono = clienteData.telefono;
        // Obtener hora actual para el comprobante
        const horaPago = new Date().toLocaleTimeString('es-ES', { hour: '2-digit', minute: '2-digit' });
        
        if (!telefono || telefono.trim() === '') {
             Alert.alert("Error de Teléfono", "No hay un número de teléfono registrado para el cliente.");
             return;
        }

        const mensaje = `
*🧾 COMPROBANTE DE PAGO FORMAL 🧾*
----------------------------------------
*Cliente:* ${clienteData.nombre}
*Expediente:* ${clienteData.expediente}

*Detalle del Abono*
----------------------------------------
✅ *Monto Recibido:* $${pagoMonto.toFixed(2)} MXN
📅 *Fecha:* ${fechaPago}
⏰ *Hora:* ${horaPago}
📝 *Concepto:* Abono de honorarios
----------------------------------------
*RESUMEN DEL EXPEDIENTE*
----------------------------------------
💰 *Total Acordado:* $${costoTotal.toFixed(2)} MXN
💵 *Total Pagado (Acumulado):* $${totalPagadoActualizado.toFixed(2)} MXN
⚠️ *Saldo Pendiente:* $${saldoPendienteActualizado.toFixed(2)} MXN
----------------------------------------
*Emitido por:*
*${DEFAULT_USER}* 👩‍⚖️
        `.trim();
        
        const encodedMessage = encodeURIComponent(mensaje);
        const cleanTelefono = telefono.replace(/\D/g, ''); 
        const whatsappUrl = `whatsapp://send?phone=${cleanTelefono}&text=${encodedMessage}`;
        
        Linking.openURL(whatsappUrl).catch(err => {
            Alert.alert(
                "Error al abrir WhatsApp",
                "Asegúrese de tener instalada la aplicación de WhatsApp y que el número de teléfono sea correcto (incluya código de país, ej: 521...).",
                [{ text: "OK" }]
            );
            console.error('Fallo al abrir WhatsApp:', err);
        });
    };
    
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
        
        const nuevoTotalPagado = totalPagado + montoFloat;
        const nuevoPendiente = costoTotal - nuevoTotalPagado;

        clientes[idx].pagos.push(nuevoPago);
        await guardarClientes(clientes);
        
        setCliente(prev => ({ 
            ...prev, 
            pagos: [...prev.pagos, nuevoPago]
        }));
        
        // 💡 Llamada a la función actualizada
        enviarComprobanteWhatsapp(montoFloat, cliente, nuevoTotalPagado, nuevoPendiente);
        
        setMonto('');
        setFechaPago(new Date().toLocaleDateString('es-ES'));
    };

    const handleArchive = (archive = true) => {
        const costoTotalSafe = costoTotal;
        const totalPagadoSafe = totalPagado;
        const pendienteSafe = pendiente;
        const isLiquidadoSafe = isLiquidado; 

        if (archive && !isLiquidadoSafe) {
             Alert.alert("Acción Bloqueada", `Para archivar al cliente, el saldo pendiente ($${pendienteSafe.toFixed(2)}) debe ser $0.00.`);
             return;
        }
        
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

                            // Recargar la lista principal o ir a archivados
                            router.replace(archive ? '/(tabs)/archivados' : '/(tabs)/');
                        } catch (e) {
                            Alert.alert("Error del Sistema", `Fallo al procesar archivo: ${e.message}`);
                        }
                    },
                },
            ]
        );
    };

    const { 
        costoTotal, 
        totalPagado, 
        pendiente, 
        isLiquidado, 
        saldoPendienteStyle, 
        isArchived 
    } = useMemo(() => {
        if (!cliente) {
            return {
                costoTotal: 0,
                totalPagado: 0,
                pendiente: 0,
                isLiquidado: false,
                saldoPendienteStyle: styles.pendiente,
                isArchived: false,
            };
        }

        const cTotal = cliente.costo_total || cliente.costo || 0;
        const tPagado = (cliente.pagos || []).reduce((acc, p) => acc + (p.monto || 0), 0);
        const pend = cTotal - tPagado;
        const isLiq = pend <= 0;

        return {
            costoTotal: cTotal,
            totalPagado: tPagado,
            pendiente: pend,
            isLiquidado: isLiq,
            saldoPendienteStyle: pend > 0 ? styles.pendiente : styles.pagado,
            isArchived: cliente.isArchived,
        };
    }, [cliente]);

    if (!cliente) {
        return <Text style={styles.loading}>Cargando datos del cliente...</Text>;
    }

    // Botón de Editar en la Cabecera
    const handleEdit = () => {
        router.push({ pathname: '/editar-cliente', params: { id: id } });
    };

    return (
        <>
            <Stack.Screen 
                options={{ 
                    title: cliente.nombre,
                    // BOTÓN DE EDICIÓN
                    headerRight: () => (
                        <TouchableOpacity 
                            onPress={handleEdit} 
                            style={{ marginRight: 10, padding: 5 }}
                        >
                            <MaterialIcons 
                                name="edit" 
                                size={24} 
                                color={COLORS.ACCENT_GOLD} 
                            />
                        </TouchableOpacity>
                    ),
                }} 
            />
            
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
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Juzgado:</Text>
                                <Text style={styles.infoValue}>{cliente.juzgado || 'N/A'}</Text> 
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Tipo de Asunto:</Text>
                                <Text style={styles.infoValue}>{cliente.tipo || 'N/A'}</Text> 
                            </View>
                            <View style={styles.detailRow}>
                                <Text style={styles.infoLabel}>Teléfono:</Text>
                                <Text style={styles.infoValue}>{cliente.telefono || 'No Especificado'}</Text> 
                            </View>
                            <View style={styles.totalRow}>
                                <Text style={styles.costoTotal}>Costo Total:</Text>
                                <Text style={styles.costoTotalValue}>${costoTotal.toFixed(2)}</Text>
                            </View>
                        </View>
                        
                        {/* Saldo y Estado */}
                        <View style={styles.saldoCard}>
                            {isArchived && <Text style={styles.archivedTag}>ESTE CLIENTE ESTÁ ARCHIVADO</Text>}
                            <Text style={styles.totalPagadoText}>Total Abonado: ${totalPagado.toFixed(2)}</Text>
                            <Text style={[styles.saldo, saldoPendienteStyle]}>
                                Saldo Pendiente: ${pendiente.toFixed(2)}
                            </Text>
                        </View>
                        
                        {/* Historial de Pagos */}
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
                        
                        {/* 💰 Agregar Pago (Solo si no está archivado) 💰 */}
                        {!isArchived && (
                            <View style={styles.paymentContainer}>
                                <Text style={styles.sectionHeader}>Registrar Nuevo Pago</Text>
                                
                                <Text style={styles.paymentLabel}>Monto del Pago</Text>
                                <TextInput
                                    style={styles.paymentInput}
                                    value={monto}
                                    onChangeText={setMonto}
                                    placeholder="Ej: 500.00"
                                    placeholderTextColor="#999"
                                    keyboardType="numeric"
                                />

                                <Text style={styles.paymentLabel}>Fecha del Pago (DD/MM/AAAA)</Text>
                                <TextInput
                                    style={styles.paymentInput}
                                    value={fechaPago}
                                    onChangeText={setFechaPago}
                                    placeholder="Ej: 01/01/2024"
                                    placeholderTextColor="#999"
                                />

                                <TouchableOpacity 
                                    style={[
                                        styles.addButton, 
                                        { opacity: isLiquidado || !monto || !fechaPago ? 0.6 : 1 } 
                                    ]}
                                    onPress={agregarPago}
                                    disabled={isLiquidado || !monto || !fechaPago}
                                >
                                    <Text style={styles.addButtonText}>AGREGAR PAGO Y ENVIAR COMPROBANTE</Text>
                                </TouchableOpacity>

                                {isLiquidado && <Text style={styles.pagadoMensaje}>¡Asunto liquidado!</Text>}
                            </View>
                        )}
                        
                        {/* Botón de Archivar/Restaurar */}
                        <View style={styles.archiveButtonContainer}>
                            {isArchived ? (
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
        borderLeftWidth: 3,
        borderLeftColor: 'gold',
        alignItems: 'center',
    },
    archivedTag: {
        color: COLORS.STATUS_ARCHIVED,
        fontWeight: 'bold',
        fontSize: 14,
        marginBottom: 10,
    },
    nameHeader: {
        fontSize: 22,
        fontWeight: 'bold',
        color: COLORS.ACCENT_GOLD,
        marginBottom: 10,
    },
    detailRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 3,
    },
    totalRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 5,
        borderTopWidth: 1,
        borderTopColor: COLORS.INPUT_BG,
        marginTop: 5,
    },
    infoLabel: {
        fontSize: 16,
        color: COLORS.TEXT_LIGHT,
        fontWeight: '500',
    },
    infoValue: {
        fontSize: 16,
        color: COLORS.TEXT_LIGHT,
    },
    costoTotal: {
        fontSize: 18,
        color: COLORS.TEXT_LIGHT,
        fontWeight: 'bold',
    },
    costoTotalValue: {
        fontSize: 18,
        color: COLORS.ACCENT_GOLD,
        fontWeight: 'bold',
    },
    totalPagadoText: {
        fontSize: 18,
        color: COLORS.STATUS_PAID,
        fontWeight: 'bold',
        marginBottom: 5,
    },
    saldo: {
        fontSize: 24,
        fontWeight: 'bold',
        marginTop: 5,
    },
    pendiente: {
        color: COLORS.STATUS_PENDING, // Rojo
    },
    pagado: {
        color: COLORS.STATUS_PAID, // Verde
    },
    sectionHeader: {
        fontSize: 20,
        fontWeight: 'bold',
        color: COLORS.ACCENT_GOLD,
        marginBottom: 10,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT_BG,
        paddingBottom: 5,
    },
    paymentList: {
        marginTop: 5,
    },
    noPayments: {
        color: '#999',
        fontStyle: 'italic',
        textAlign: 'center',
        padding: 10,
    },
    paymentItem: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingVertical: 8,
        borderBottomWidth: 1,
        borderBottomColor: COLORS.INPUT_BG,
    },
    paymentDate: {
        color: COLORS.TEXT_LIGHT,
        fontSize: 16,
    },
    paymentAmount: {
        color: COLORS.STATUS_PAID,
        fontSize: 16,
        fontWeight: 'bold',
    },
    paymentContainer: { 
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
    pagadoMensaje: {
        color: COLORS.STATUS_PAID,
        textAlign: 'center',
        marginTop: 10,
        fontWeight: 'bold',
    },
    archiveButtonContainer: { 
        marginTop: 10, 
        paddingTop: 10, 
    },
    archiveButton: { 
        backgroundColor: 'darkorange', // Color para Archivar
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
    },
    restoreButton: { 
        backgroundColor: COLORS.STATUS_ARCHIVED, // Color para Restaurar
        padding: 15,
        borderRadius: 5,
        alignItems: 'center',
    },
    archiveButtonText: {
        color: COLORS.TEXT_LIGHT,
        fontSize: 16,
        fontWeight: 'bold',
    },
});