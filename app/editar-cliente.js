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
    TEXT_LIGHT: '#ffffff',     
    ACCENT_GOLD: '#b8860b',    
    INPUT_BG: '#333333',       
    INPUT_TEXT: '#ffffff',     
    INPUT_BORDER: '#b8860b',   
    BUTTON_BG: '#684a0c',      
    BUTTON_TEXT: '#ffffff',    
    BUTTON_DISABLED: '#444444', 
};

export default function EditarCliente() {
    const router = useRouter();
    const params = useLocalSearchParams();
    const id = params.id ? Number(params.id) : null; 

    const [nombre, setNombre] = useState('');
    const [expediente, setExpediente] = useState('');
    const [juzgado, setJuzgado] = useState('');
    const [tipo, setTipo] = useState('');
    const [costo, setCosto] = useState('');
    const [telefono, setTelefono] = useState(''); 
    const [originalClientData, setOriginalClientData] = useState(null); 

    // 💡 LÓGICA DE CARGA: Cargar datos si se está editando
    useEffect(() => {
        if (id) {
            const cargarDatosCliente = async () => {
                const clientes = await obtenerClientes();
                const clienteAEditar = clientes.find((c) => c.id === id);

                if (clienteAEditar) {
                    setNombre(clienteAEditar.nombre);
                    setExpediente(clienteAEditar.expediente);
                    setJuzgado(clienteAEditar.juzgado || '');
                    setTipo(clienteAEditar.tipo || '');
                    setCosto(clienteAEditar.costo_total ? String(clienteAEditar.costo_total) : ''); 
                    setTelefono(clienteAEditar.telefono || '');
                    setOriginalClientData(clienteAEditar); 
                } else {
                    Alert.alert("Error", "Cliente no encontrado para edición.");
                    router.back();
                }
            };
            cargarDatosCliente();
        }
    }, [id]);

    const handleGuardar = async () => {
        // Validación mínima
        if (!nombre || !expediente || !costo || isNaN(parseFloat(costo))) {
            Alert.alert("Error", "Por favor, complete todos los campos obligatorios (*).");
            return;
        }

        try {
            const clientes = await obtenerClientes();
            const nuevoCosto = parseFloat(costo);
            
            if (id && originalClientData) {
                // --- 🛠️ LÓGICA DE EDICIÓN 🛠️ ---
                const clienteIndex = clientes.findIndex((c) => c.id === id);
                
                if (clienteIndex === -1) {
                    Alert.alert("Error", "Cliente no encontrado para edición.");
                    return;
                }

                const clienteActualizado = {
                    ...originalClientData, 
                    nombre: nombre.trim(),
                    expediente: expediente.trim(),
                    juzgado: juzgado.trim(),
                    tipo: tipo.trim(),
                    costo_total: nuevoCosto,
                    telefono: telefono.trim(),
                    // Aseguramos que los pagos y el archivo se mantengan intactos
                    pagos: originalClientData.pagos, 
                    isArchived: originalClientData.isArchived,
                };

                clientes[clienteIndex] = clienteActualizado;
                await guardarClientes(clientes);
                
                Alert.alert("Éxito", "Información del cliente actualizada correctamente.");
                
                // ✅ CORRECCIÓN: Usamos router.back() para volver a la instancia de DetalleCliente
                router.back(); 

            } else {
                // --- ➕ LÓGICA DE CREACIÓN ➕ ---
                const nuevoCliente = {
                    id: Date.now(),
                    nombre: nombre.trim(),
                    expediente: expediente.trim(),
                    juzgado: juzgado.trim(),
                    tipo: tipo.trim(),
                    costo_total: nuevoCosto,
                    telefono: telefono.trim(),
                    pagos: [],
                    isArchived: false,
                };

                clientes.push(nuevoCliente);
                await guardarClientes(clientes);

                Alert.alert("Éxito", "Cliente guardado correctamente.");
                router.back(); 
            }

        } catch (error) {
            console.error(error);
            Alert.alert("Error", "No se pudo guardar la información del cliente.");
        }
    };

    const isFormValid = nombre.trim() && expediente.trim() && costo.trim() && !isNaN(parseFloat(costo));
    const screenTitle = id ? 'Editar Cliente' : 'Nuevo Cliente';

    return (
        <KeyboardAvoidingView 
            style={styles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
        >
            <Stack.Screen options={{ title: screenTitle }} />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.container}>
                    <Text style={styles.header}>{screenTitle}</Text>

                    {/* Nombre */}
                    <Text style={styles.label}>Nombre Completo:</Text>
                    <TextInput
                        style={styles.input}
                        value={nombre}
                        onChangeText={setNombre}
                        placeholder="Nombre(s) y Apellido(s)"
                        placeholderTextColor="#999"
                    />

                    {/* Expediente */}
                    <Text style={styles.label}>Expediente:</Text>
                    <TextInput
                        style={styles.input}
                        value={expediente}
                        onChangeText={setExpediente}
                        placeholder="Ej: 1234/2024"
                        placeholderTextColor="#999"
                    />

                    {/* Juzgado */}
                    <Text style={styles.label}>Juzgado:</Text>
                    <TextInput
                        style={styles.input}
                        value={juzgado}
                        onChangeText={setJuzgado}
                        placeholder=""
                        placeholderTextColor="#999"
                    />

                    {/* Tipo de Asunto */}
                    <Text style={styles.label}>Tipo de Asunto:</Text>
                    <TextInput
                        style={styles.input}
                        value={tipo}
                        onChangeText={setTipo}
                        placeholder="Ej: Divorcio, Sucesión, Civil, Familiar"
                        placeholderTextColor="#999"
                    />

                    {/* Costo Total */}
                    <Text style={styles.label}>Costo Total del Asunto:</Text>
                    <TextInput
                        style={styles.input}
                        value={costo}
                        onChangeText={setCosto}
                        placeholder="Ej: 15000.00"
                        placeholderTextColor="#999"
                        keyboardType="numeric"
                    />
                    
                    {/* Teléfono (CRUCIAL PARA WHATSAPP) */}
                    <Text style={styles.label}>Teléfono (con clave de país):</Text>
                    <TextInput
                        style={styles.input}
                        value={telefono}
                        onChangeText={setTelefono}
                        placeholder="Ej: +526141234567"
                        placeholderTextColor="#999"
                        keyboardType="phone-pad"
                    />


                    <TouchableOpacity
                        style={[
                            styles.guardarButton,
                            { opacity: isFormValid ? 1 : 0.5 }
                        ]}
                        onPress={handleGuardar}
                        disabled={!isFormValid}
                    >
                        <Text style={styles.guardarButtonText}>
                            {id ? 'GUARDAR CAMBIOS' : 'GUARDAR CLIENTE'}
                        </Text>
                    </TouchableOpacity>

                </View>
            </ScrollView>
        </KeyboardAvoidingView>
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
        padding: 20,
        backgroundColor: COLORS.BACKGROUND_DARK, 
    },
    header: {
        fontSize: 28, 
        fontWeight: 'bold', 
        marginBottom: 30, 
        color: COLORS.ACCENT_GOLD, 
        textAlign: 'center',
    },
    label: {
        fontSize: 18, 
        marginBottom: 8,
        marginTop: 15, 
        fontWeight: 'bold', 
        color: COLORS.TEXT_LIGHT, 
    },
    input: {
        borderWidth: 1,
        borderColor: COLORS.INPUT_BORDER, 
        backgroundColor: COLORS.INPUT_BG, 
        color: COLORS.INPUT_TEXT, 
        padding: 15, 
        borderRadius: 5,
        fontSize: 18,
        height: 55, 
    },
    guardarButton: {
        backgroundColor: COLORS.BUTTON_BG,
        padding: 18,
        borderRadius: 8,
        marginTop: 40, 
        alignItems: 'center',
    },
    guardarButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 20, 
        fontWeight: 'bold',
    },
});