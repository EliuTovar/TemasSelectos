// constants/auth.js

// Usuario fijo que no puede ser modificado por el usuario
export const DEFAULT_USER = "Lic. Lizbeth Tovar";

// 🛑 IMPORTANTE: En una app real, esta contraseña NUNCA debe ser texto plano.
// Usaremos "password123" por simplicidad, pero se debe usar un hash (ej: bcrypt).
export const DEFAULT_PASSWORD = "6979";

// Clave para guardar el estado de autenticación en AsyncStorage
export const AUTH_STORAGE_KEY = "@user_is_logged_in";