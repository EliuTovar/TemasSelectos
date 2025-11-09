import { useAuth } from '@/hooks/useAuth';
import { LinearGradient } from 'expo-linear-gradient';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  Alert,
  ImageBackground,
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

const JusticeBackground = require('../assets/images/justice_background.png');


export default function LoginScreen() {
  const { login, defaultUsername } = useAuth();
  const [password, setPassword] = useState('');
  const [isLoggingIn, setIsLoggingIn] = useState(false);

  const handleLogin = async () => {
    setIsLoggingIn(true);
    if (!password) {
      setIsLoggingIn(false);
      return;
    }

    const success = await login(password);
    setIsLoggingIn(false);

    if (success) {
      router.replace('/(tabs)');
    } else {
      Alert.alert("Error de Acceso", "Contraseña incorrecta. Por favor, inténtelo de nuevo.");
      setPassword('');
    }
  };

  return (
    <ImageBackground
      source={JusticeBackground}
      style={styles.container}
      resizeMode="contain"
      imageStyle={styles.backgroundImageStyle}
    >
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
          />

          <TouchableOpacity
            style={[ styles.ingresarButton ]}
            onPress={handleLogin}
            disabled={!password || isLoggingIn}
          >
            <Text style={styles.ingresarButtonText}>
              {isLoggingIn ? "INICIANDO..." : "INICIAR"}
            </Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    </ImageBackground>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: COLORS.BACKGROUND_DARK,
  },

  fullScreenGradient: {
    position: 'absolute',
    left: 0,
    right: 0,
    top: 0,
    bottom: 0,
    zIndex: 5,
    justifyContent: 'center',
    alignItems: 'center',
  },

  backgroundImageStyle: {
    width: '100%',
    height: 'auto',
    marginRight: 35,
    marginLeft:6,
    top: 0,
    bottom: 80,
  },

  overlayContent: {
    width: '85%',
    paddingHorizontal: 20,
    zIndex: 10,
    marginTop: -50,
  },

  header: {
    fontSize: 32,
    fontWeight: 'bold',
    textAlign: 'center',
    color: COLORS.ACCENT_GOLD,
    marginBottom: 60,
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