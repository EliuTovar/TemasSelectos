import { useAuth } from '@/hooks/useAuth';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform, // 💡 CAMBIO 1: Usamos Image en lugar de ImageBackground
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

const COLORS = {
  BACKGROUND_DARK: '#1a1919',
  TEXT_LIGHT: '#ccb886ff',
  ACCENT_GOLD: '#000000ff',
  INPUT_BG: '#1a1919',
  INPUT_TEXT: '#ccb886ff',
  INPUT_BORDER: '#ccb886ff',
  BUTTON_BG: '#8b7130ff',
  BUTTON_TEXT: '#ccb886ff',
};

// ⚠️ NOTA: Asegúrate de que esta ruta sea correcta para tu proyecto
const JusticeBackground = require('../assets/images/justice_background.png');


export default function LoginScreen() {
  const { login, defaultUsername } = useAuth();
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = useCallback(async () => {
    
    if (isLoggingIn || !password) {
      if (!password) {
        Alert.alert("Atención", "Por favor, ingrese su contraseña.");
      }
      return; 
    }
    
    setIsLoggingIn(true);
    try {
      const success = await login(password);

      if (success) {
        router.replace('/(tabs)'); 
      } else {
        Alert.alert("Error de Acceso", "Contraseña incorrecta. Por favor, inténtelo de nuevo.");
        setPassword('');
      }
    } catch (error) {
        console.error("Error durante el login:", error);
        Alert.alert("Error Crítico", "No se pudo iniciar sesión debido a un problema.");
    } finally {
        setIsLoggingIn(false); 
    }
  }, [login, password, isLoggingIn]);

  return (
    // 💡 CAMBIO 2: Contenedor principal para KeyboardAvoidingView
    <KeyboardAvoidingView 
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      style={styles.containerWrapper} 
    >
      {/* 🖼️ CAMBIO 3: IMAGEN DE FONDO ABSOLUTA */}
      <Image 
        source={JusticeBackground}
        style={styles.absoluteBackground} 
        resizeMode="contain"
      />

      <LinearGradient
        colors={[
          'rgba(26, 25, 25, 0)',
          'rgba(26, 25, 25, 0)',
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0)',
          'rgba(0, 0, 0, 0)',
          'rgba(26, 26, 26, 1)',
          'rgba(19, 19, 19, 1)',
          'rgba(14, 14, 14, 1)',
        ]}
        // 💡 CAMBIO 4: El gradiente ahora es full screen
        style={styles.fullScreenGradient} 
      >
        <View style={styles.overlayContent}>

          <Text style={styles.label}>Usuario</Text>
          <TextInput
            style={styles.input}
            value={defaultUsername}
            editable={false}
            placeholderTextColor={COLORS.INPUT_TEXT}
          />

          <Text style={styles.label}>Contraseña</Text>
          <TextInput
            style={styles.input}
            placeholder="Ingrese su contraseña"
            placeholderTextColor={COLORS.INPUT_TEXT}
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onSubmitEditing={handleLogin}
            keyboardType='numeric' 
            returnKeyType="go" 
            blurOnSubmit={false} 
          />

          <TouchableOpacity
            style={[ styles.ingresarButton ]}
            onPress={handleLogin}
            disabled={isLoggingIn} 
          >
            <Text style={styles.ingresarButtonText}>
              {isLoggingIn ? "INICIANDO..." : "INICIAR"}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  // 💡 NUEVO ESTILO: Contenedor Wrapper para KeyboardAvoidingView
  containerWrapper: {
    flex: 1, 
    backgroundColor: COLORS.BACKGROUND_DARK,
  },
  
  // 💡 NUEVO ESTILO: Imagen de fondo absoluta
  absoluteBackground: {
    position: 'absolute',
    width: '100%',
    height: '100%',
    // Si necesitas ajustes de posición específicos, aplícalos aquí
    // Por ejemplo, para replicar los ajustes originales:
    // marginRight: 35, 
    // marginLeft: 6,
    // top: 0, 
    // bottom: 80, 
    // Esto asegura que la imagen siempre ocupe el espacio completo y no se redimensione.
  },

  // ELIMINAMOS el estilo 'container' original (que ya no se usa)

  fullScreenGradient: {
    // Asegura que el gradiente siempre cubra todo el espacio disponible
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  // ELIMINAMOS backgroundImageStyle ya que ahora usamos absoluteBackground

  overlayContent: {
    width: '85%',
    paddingHorizontal: 20,
    zIndex: 10,
    marginTop: -50,
  },

  label: {
    fontSize: 18,
    marginBottom: 10,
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
    marginBottom: 25,
    fontSize: 18,
    height: 55,
  },

  ingresarButton: {
    backgroundColor: COLORS.BUTTON_BG,
    padding: 14,
    borderRadius: 5,
    marginTop: 25,
    alignItems: 'center',
  },
  ingresarButtonText: {
    color: COLORS.BUTTON_TEXT,
    fontSize: 17,
    fontWeight: 'bold',
  },
});