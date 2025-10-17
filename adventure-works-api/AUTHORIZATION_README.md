# Sistema de Autorización - Adventure Works API

Este documento describe el sistema de autorización implementado en la API de Adventure Works, que controla el acceso a los diferentes endpoints basándose en roles de usuario.

## Arquitectura del Sistema

### Roles Disponibles

1. **ADMIN**: Acceso completo a todas las rutas
2. **VENDEDOR**: Acceso a todas las rutas excepto las de usuarios y roles
3. **Sin rol**: Solo acceso a las rutas de autenticación

### Middleware de Autorización

El sistema utiliza varios middleware para controlar el acceso:

- `authenticateToken`: Verifica que el usuario esté autenticado
- `authorize(allowedRoles, restrictedRoutes)`: Middleware genérico de autorización
- `requireAdmin()`: Requiere rol ADMIN
- `requireAdminOrVendor(restrictedRoutes)`: Permite ADMIN y VENDEDOR, con rutas restringidas

## Configuración de Rutas

### Rutas Públicas (Sin Autenticación)
- `POST /api/auth/register` - Registro de usuarios
- `POST /api/auth/login` - Inicio de sesión

### Rutas Solo para ADMIN
- `GET|POST|PUT|DELETE /api/users/*` - Gestión de usuarios
- `GET|POST|PUT|DELETE /api/roles/*` - Gestión de roles

### Rutas para ADMIN y VENDEDOR
- `GET|POST|PUT|DELETE /api/products/*` - Gestión de productos
- `GET|POST|PUT|DELETE /api/inventory/*` - Gestión de inventario
- `GET|POST|PUT|DELETE /api/sales-order-headers/*` - Gestión de órdenes de venta
- `GET|POST|PUT|DELETE /api/sales-order-details/*` - Gestión de detalles de órdenes

### Rutas Privadas (Requieren Autenticación)
- `GET /api/auth/whoami` - Información del usuario actual

## Uso del Sistema

### 1. Registro de Usuario
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "contraseña123",
    "name": "Nombre Usuario",
    "roleId": "role-id-opcional"
  }'
```

### 2. Inicio de Sesión
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "usuario@ejemplo.com",
    "password": "contraseña123"
  }'
```

### 3. Acceso a Rutas Protegidas
```bash
curl -X GET http://localhost:3000/api/products \
  -H "Authorization: Bearer tu-token-jwt"
```

## Códigos de Respuesta

- **200**: Acceso exitoso
- **401**: No autenticado (token faltante o inválido)
- **403**: No autorizado (rol insuficiente)
- **404**: Recurso no encontrado
- **500**: Error interno del servidor

## Configuración de Roles

### Crear Roles en la Base de Datos

```sql
-- Crear roles básicos
INSERT INTO roles (name) VALUES ('ADMIN');
INSERT INTO roles (name) VALUES ('VENDEDOR');

-- Asignar rol a un usuario
UPDATE users SET role_id = (SELECT id FROM roles WHERE name = 'ADMIN') 
WHERE email = 'admin@ejemplo.com';
```

### Obtener ID de Roles

```bash
# Listar todos los roles (requiere token de ADMIN)
curl -X GET http://localhost:3000/api/roles \
  -H "Authorization: Bearer admin-token"
```

## Pruebas del Sistema

### Script de Prueba Automatizada

Ejecuta el script de prueba para verificar que el sistema funciona correctamente:

```bash
# En Windows (PowerShell)
./test-auth.sh

# En Linux/Mac
chmod +x test-auth.sh
./test-auth.sh
```

### Pruebas Manuales

1. **Probar rutas públicas**:
   - Registro y login deben funcionar sin token

2. **Probar rutas protegidas sin token**:
   - Deben retornar 401

3. **Probar con usuario sin rol**:
   - Deben retornar 403

4. **Probar con usuario ADMIN**:
   - Debe acceder a todas las rutas

5. **Probar con usuario VENDEDOR**:
   - Debe acceder a productos, inventario y órdenes
   - No debe acceder a usuarios y roles

## Estructura de Respuestas de Error

### Error de Autenticación (401)
```json
{
  "success": false,
  "message": "Token de autorización requerido",
  "data": null
}
```

### Error de Autorización (403)
```json
{
  "success": false,
  "message": "No tienes permisos para acceder a este recurso",
  "data": null
}
```

### Usuario Sin Rol (403)
```json
{
  "success": false,
  "message": "Usuario sin rol asignado",
  "data": null
}
```

## Extensibilidad

### Agregar Nuevos Roles

1. Crear el rol en la base de datos
2. Actualizar el middleware `authorize()` si es necesario
3. Crear nuevos middleware específicos si se requiere lógica compleja

### Agregar Nuevas Rutas Protegidas

1. Importar los middleware necesarios
2. Aplicar `authenticateToken` y el middleware de autorización apropiado
3. Documentar los permisos requeridos

## Seguridad

- Los tokens JWT tienen expiración configurable
- Las contraseñas se hashean con bcrypt
- Los roles se validan en cada petición
- No se exponen información sensible en los errores

## Troubleshooting

### Problemas Comunes

1. **Error 401 en rutas que deberían ser públicas**:
   - Verificar que no se haya aplicado middleware de autenticación

2. **Error 403 con usuario válido**:
   - Verificar que el usuario tenga un rol asignado
   - Verificar que el rol tenga permisos para la ruta

3. **Token inválido**:
   - Verificar que el token no haya expirado
   - Verificar el formato del header Authorization

### Logs de Debug

Para habilitar logs detallados, configurar el nivel de log en la aplicación y revisar:
- Validación de tokens
- Verificación de roles
- Rutas accedidas

