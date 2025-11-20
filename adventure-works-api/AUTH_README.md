# Sistema de Autenticación - Adventure Works API

## Descripción

Se ha implementado un sistema completo de autenticación JWT para la API de Adventure Works, incluyendo registro, login y verificación de usuarios.

## Características Implementadas

### 1. Autenticación JWT
- Generación y verificación de tokens JWT
- Configuración mediante variables de entorno
- Tokens con expiración configurable

### 2. Hash de Contraseñas
- Uso de bcryptjs para hash seguro de contraseñas
- Salt rounds configurados a 12
- Verificación de contraseñas en login y cambio de contraseña

### 3. Endpoints de Autenticación

#### POST /auth/register
Registra un nuevo usuario en el sistema.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "name": "Nombre Usuario",
  "password": "Password123",
  "roleId": "uuid-del-rol" // opcional
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario registrado exitosamente",
  "data": {
    "user": {
      "id": "uuid",
      "email": "usuario@ejemplo.com",
      "name": "Nombre Usuario",
      "role": {
        "id": "uuid",
        "name": "nombre-rol"
      }
    },
    "token": "jwt-token"
  }
}
```

#### POST /auth/login
Autentica un usuario existente.

**Body:**
```json
{
  "email": "usuario@ejemplo.com",
  "password": "Password123"
}
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Usuario autenticado exitosamente",
  "data": {
    "user": {
      "id": "uuid",
      "email": "usuario@ejemplo.com",
      "name": "Nombre Usuario",
      "role": {
        "id": "uuid",
        "name": "nombre-rol"
      }
    },
    "token": "jwt-token"
  }
}
```

#### GET /auth/whoami
Obtiene información del usuario actual (requiere autenticación).

**Headers:**
```
Authorization: Bearer <jwt-token>
```

**Respuesta:**
```json
{
  "success": true,
  "message": "Información del usuario obtenida exitosamente",
  "data": {
    "user": {
      "id": "uuid",
      "email": "usuario@ejemplo.com",
      "name": "Nombre Usuario",
      "role": {
        "id": "uuid",
        "name": "nombre-rol"
      }
    }
  }
}
```

## Middleware de Autenticación

### authenticateToken
Middleware que verifica la validez del token JWT en el header Authorization.

**Uso:**
```typescript
import { authenticateToken } from "./middleware/auth.ts";

router.get("/protected-route", authenticateToken, controller);
```

### optionalAuth
Middleware opcional que no falla si no hay token presente.

**Uso:**
```typescript
import { optionalAuth } from "./middleware/auth.ts";

router.get("/optional-auth-route", optionalAuth, controller);
```

## Variables de Entorno Requeridas

```env
# JWT Configuration
JWT_SECRET=your-super-secret-jwt-key-that-should-be-at-least-32-characters-long
JWT_EXPIRES_IN=24h
```

## Validaciones Implementadas

### Registro
- Email válido y único
- Nombre requerido (máximo 255 caracteres)
- Contraseña con mínimo 8 caracteres
- Contraseña debe contener al menos una letra minúscula, una mayúscula y un número
- RoleId opcional pero debe ser UUID válido si se proporciona

### Login
- Email válido
- Contraseña requerida (mínimo 8 caracteres)

### Headers de Autenticación
- Formato: `Bearer <token>`
- Token debe ser válido y no expirado

## Archivos Creados/Modificados

### Nuevos Archivos
- `src/schemas/auth.schema.ts` - Schemas de validación para autenticación
- `src/services/auth.service.ts` - Lógica de negocio para autenticación
- `src/controllers/auth.controller.ts` - Controladores para endpoints de auth
- `src/middleware/auth.ts` - Middleware de autenticación JWT
- `src/routes/auth.route.ts` - Rutas de autenticación

### Archivos Modificados
- `src/services/user.service.ts` - Actualizado para usar bcrypt
- `src/routes/index.ts` - Integradas rutas de autenticación
- `env.ts` - Agregadas variables de entorno para JWT

## Seguridad

1. **Contraseñas**: Hasheadas con bcryptjs (12 salt rounds)
2. **Tokens JWT**: Firmados con clave secreta configurable
3. **Validación**: Schemas Zod para validación de entrada
4. **Headers**: Validación estricta del formato Authorization
5. **Expiración**: Tokens con tiempo de vida configurable

## Uso en el Frontend

```javascript
// Login
const response = await fetch('/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'usuario@ejemplo.com',
    password: 'Password123'
  })
});

const { data } = await response.json();
const token = data.token;

// Usar token en requests autenticados
const protectedResponse = await fetch('/auth/whoami', {
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

