import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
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

import { COLORS } from '@/constants/colors'; // ⬅️ IMPORTADO
import { guardarClientes, obtenerClientes } from '../utils/storage';


export default function AgregarCliente() {
    const router = useRouter();

    const [nombre, setNombre] = useState('');
    const [expediente, setExpediente] = useState('');
    const [juzgado, setJuzgado] = useState('');
    const [tipo, setTipo] = useState('');
    const [costo, setCosto] = useState('');
    const [telefono, setTelefono] = useState(''); 
    const [notas, setNotas] = useState('');


    // Validación simple del formulario
    const isFormValid = nombre.trim() !== '' && expediente.trim() !== '' && tipo.trim() !== '' && juzgado.trim() !== '';

    const handleSave = async () => {
        if (!isFormValid) {
            Alert.alert("Error", "Por favor, completa los campos Nombre, Expediente, Juzgado y Tipo.");
            return;
        }

        const newCliente = {
            id: Date.now(), // ID único basado en el timestamp
            nombre: nombre.trim(),
            expediente: expediente.trim(),
            juzgado: juzgado.trim(),
            tipo: tipo.trim(),
            costo: parseFloat(costo) || 0,
            telefono: telefono.trim(),
            notas: notas.trim(),
            isArchived: false,
            pagos: [], // Array vacío para pagos
            totalPagado: 0,
        };

        try {
            const clientes = await obtenerClientes();
            const updatedClientes = [...clientes, newCliente];
            await guardarClientes(updatedClientes);
            
            Alert.alert("Éxito", "Cliente agregado correctamente.");
            router.replace('/index'); // Volver a la lista principal
        } catch (error) {
            Alert.alert("Error", "No se pudo guardar el cliente.");
            console.error(error);
        }
    };

    return (
        <KeyboardAvoidingView 
            style={styles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <Stack.Screen options={{ title: 'Agregar Nuevo Cliente' }} />
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <View style={styles.container}>
                    <Text style={styles.header}>Nuevo Expediente</Text>

                    <Text style={styles.label}>Nombre Completo:</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Nombre del Cliente"
                        placeholderTextColor="#777"
                        value={nombre}
                        onChangeText={setNombre}
                    />

                    <Text style={styles.label}>No. de Expediente </Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Número de Expediente"
                        placeholderTextColor="#777"
                        value={expediente}
                        onChangeText={setExpediente}
                    />

                    <Text style={styles.label}>Juzgado *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Juzgado o Institución"
                        placeholderTextColor="#777"
                        value={juzgado}
                        onChangeText={setJuzgado}
                    />

                    <Text style={styles.label}>Tipo de Asunto *</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Ej: Divorcio, Cobro, Penal"
                        placeholderTextColor="#777"
                        value={tipo}
                        onChangeText={setTipo}
                    />
                    
                    <Text style={styles.label}>Costo Total del Caso ($)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="0.00"
                        placeholderTextColor="#777"
                        keyboardType="numeric"
                        value={costo}
                        onChangeText={setCosto}
                    />

                    <Text style={styles.label}>Teléfono</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="Teléfono de contacto"
                        placeholderTextColor="#777"
                        keyboardType="phone-pad"
                        value={telefono}
                        onChangeText={setTelefono}
                    />
                    
                    <Text style={styles.label}>Notas Adicionales</Text>
                    <TextInput
                        style={[styles.input, styles.textArea]}
                        placeholder="Añade detalles importantes"
                        placeholderTextColor="#777"
                        value={notas}
                        onChangeText={setNotas}
                        multiline
                    />

                    <TouchableOpacity
                        style={[
                            styles.guardarButton,
                            !isFormValid && styles.guardarButtonDisabled
                        ]}
                        onPress={handleSave}
                        disabled={!isFormValid}
                    >
                        <Text style={styles.guardarButtonText}>Guardar Cliente</Text>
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
        backgroundColor: COLORS.BACKGROUND_DARK, // Fondo explícito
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
    textArea: {
        minHeight: 100, 
        textAlignVertical: 'top', 
        paddingTop: 15,
    },
    guardarButton: {
        backgroundColor: COLORS.BUTTON_BG,
        padding: 18,
        borderRadius: 8,
        alignItems: 'center',
        marginTop: 30,
        marginBottom: 40, 
    },
    guardarButtonDisabled: {
        backgroundColor: COLORS.BUTTON_DISABLED, 
    },
    guardarButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 18,
        fontWeight: 'bold',
    },
});