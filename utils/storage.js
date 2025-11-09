// utils/storage.js
import AsyncStorage from '@react-native-async-storage/async-storage';

const CLIENTES_STORAGE_KEY = '@app_clientes_data';

/**
 * Obtiene la lista de clientes desde AsyncStorage.
 * @returns {Array} Lista de clientes.
 */
export async function obtenerClientes() {
  try {
    const jsonValue = await AsyncStorage.getItem(CLIENTES_STORAGE_KEY);
    // Si no hay datos, retorna un array vacío.
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error("Error al obtener clientes:", e);
    return [];
  }
}

/**
 * Guarda la lista de clientes en AsyncStorage.
 * @param {Array} clientes Lista de clientes a guardar.
 */
export async function guardarClientes(clientes) {
  try {
    const jsonValue = JSON.stringify(clientes);
    await AsyncStorage.setItem(CLIENTES_STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error("Error al guardar clientes:", e);
  }
}