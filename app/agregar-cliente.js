import { Stack, useRouter } from 'expo-router';
import { useState } from 'react';
import {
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
};

export default function AgregarCliente() {
    const router = useRouter();

    const [nombre, setNombre] = useState('');
    const [expediente, setExpediente] = useState('');
    const [juzgado, setJuzgado] = useState('');
    const [tipo, setTipo] = useState('');
    const [costo, setCosto] = useState('');

    const handleGuardarCliente = async () => {
        const costoTotal = parseFloat(costo) || 0; 
        
        const listaClientes = await obtenerClientes();
        
        const nuevoCliente = {
            id: Date.now(),
            nombre,
            expediente,
            juzgado,
            tipo_asunto: tipo,
            costo_total: costoTotal,
            pagos: [],
            isArchived: false,
        };
        
        await guardarClientes([...listaClientes, nuevoCliente]); 
        
        router.back();
    };
    
    const isFormValid = nombre.trim().length > 0 && expediente.trim().length > 0;

    return (
        <KeyboardAvoidingView 
            style={styles.keyboardView}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'} 
            keyboardVerticalOffset={60}
        >
            <ScrollView contentContainerStyle={styles.scrollContainer}>
                <Stack.Screen
                    options={{
                        title: 'Registrar Cliente', 
                    }}
                />
                
                <View style={styles.container}>
                    <Text style={styles.header}>Registrar Nuevo Cliente</Text> 
                    
                    {/* Campos de entrada con estilo oscuro/dorado */}
                    <Text style={styles.label}>Nombre</Text>
                    <TextInput 
                        placeholder="Nombre completo del cliente" 
                        placeholderTextColor={COLORS.INPUT_TEXT}
                        value={nombre} 
                        onChangeText={setNombre} 
                        style={styles.input} 
                    />
                    
                    <Text style={styles.label}>Expediente</Text>
                    <TextInput 
                        placeholder="Número de Expediente (Requerido)" 
                        placeholderTextColor={COLORS.INPUT_TEXT}
                        value={expediente} 
                        onChangeText={setExpediente} 
                        style={styles.input} 
                    />
                    
                    <Text style={styles.label}>Juzgado</Text>
                    <TextInput 
                        placeholder="Juzgado o Tribunal" 
                        placeholderTextColor={COLORS.INPUT_TEXT}
                        value={juzgado} 
                        onChangeText={setJuzgado} 
                        style={styles.input} 
                    />
                    
                    <Text style={styles.label}>Tipo de Asunto</Text>
                    <TextInput 
                        placeholder="Ej: Divorcio, Mercantil, Penal" 
                        placeholderTextColor={COLORS.INPUT_TEXT}
                        value={tipo} 
                        onChangeText={setTipo} 
                        style={styles.input} 
                    />
                    
                    <Text style={styles.label}>Costo Total (Monto)</Text>
                    <TextInput 
                        placeholder="Costo Total del Asunto" 
                        placeholderTextColor={COLORS.INPUT_TEXT}
                        value={costo} 
                        keyboardType="numeric" 
                        onChangeText={setCosto} 
                        style={styles.input} 
                    />

                    {/* Botón Guardar Cliente */}
                    <TouchableOpacity
                        style={[
                            styles.guardarButton, 
                            { opacity: isFormValid ? 1 : 0.6 }
                        ]}
                        onPress={handleGuardarCliente} 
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
        marginTop: 30, 
        backgroundColor: COLORS.BUTTON_BG, 
        padding: 18,
        borderRadius: 5,
        alignItems: 'center',
    },
    guardarButtonText: {
        color: COLORS.BUTTON_TEXT,
        fontSize: 20, 
        fontWeight: 'bold',
    }
});