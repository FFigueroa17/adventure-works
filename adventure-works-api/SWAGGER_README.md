# Documentación de la API con Swagger

## Descripción

La API de Adventure Works ahora incluye documentación interactiva generada con Swagger/OpenAPI 3.0. Esta documentación proporciona una interfaz web intuitiva para explorar y probar todos los endpoints disponibles.

## Acceso a la Documentación

Una vez que la aplicación esté ejecutándose, puedes acceder a la documentación de Swagger en la siguiente URL:

```
http://localhost:3000/api-docs
```

## Características de la Documentación

### 1. Interfaz Interactiva
- **Exploración visual**: Navega por todos los endpoints organizados por categorías (tags)
- **Pruebas en vivo**: Ejecuta requests directamente desde la interfaz
- **Autenticación integrada**: Incluye soporte para JWT Bearer tokens

### 2. Categorías de Endpoints
- **Sistema**: Endpoints de salud y monitoreo
- **Autenticación**: Login, registro y gestión de sesiones
- **Productos**: CRUD completo de productos
- **Usuarios**: Gestión de usuarios del sistema
- **Roles**: Administración de roles y permisos
- **Inventario**: Control de stock y disponibilidad
- **Órdenes de Venta**: Gestión de pedidos y transacciones

### 3. Esquemas de Respuesta
- **Respuestas de éxito**: Formato estandarizado con `success`, `message` y `data`
- **Respuestas de error**: Manejo consistente de errores con códigos HTTP apropiados
- **Paginación**: Información detallada para endpoints con listas paginadas

## Uso de la Autenticación

Para probar endpoints que requieren autenticación:

1. **Registrar un usuario**: Usa el endpoint `POST /api/auth/register`
2. **Iniciar sesión**: Usa el endpoint `POST /api/auth/login` para obtener el token JWT
3. **Autorizar requests**: Haz clic en el botón "Authorize" en la interfaz de Swagger
4. **Ingresar token**: Introduce el token en el formato `Bearer <tu-token>`

## Estructura de Respuestas

### Respuesta Exitosa
```json
{
  "success": true,
  "message": "Operación realizada exitosamente",
  "data": { ... }
}
```

### Respuesta de Error
```json
{
  "success": false,
  "message": "Mensaje de error descriptivo",
  "data": null
}
```

### Respuesta con Paginación
```json
{
  "success": true,
  "message": "Datos obtenidos exitosamente",
  "data": [...],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 100,
    "totalPages": 10
  }
}
```

## Desarrollo y Mantenimiento

### Agregar Documentación a Nuevos Endpoints

Para documentar un nuevo endpoint, agrega comentarios JSDoc con anotaciones Swagger:

```typescript
/**
 * @swagger
 * /api/endpoint:
 *   get:
 *     summary: Descripción breve
 *     description: Descripción detallada
 *     tags: [Categoría]
 *     parameters:
 *       - in: query
 *         name: param
 *         schema:
 *           type: string
 *         description: Descripción del parámetro
 *     responses:
 *       200:
 *         description: Respuesta exitosa
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 */
```

### Actualizar la Documentación

La documentación se genera automáticamente al iniciar la aplicación. Los cambios en los comentarios JSDoc se reflejarán inmediatamente al reiniciar el servidor.

## Configuración Técnica

- **OpenAPI Version**: 3.0.0
- **Librerías**: swagger-jsdoc, swagger-ui-express
- **Ruta de configuración**: `src/config/swagger.ts`
- **Archivos escaneados**: `src/routes/*.ts`, `src/controllers/*.ts`

## Notas Adicionales

- La documentación está disponible solo en el entorno de desarrollo por defecto
- Para producción, considera restringir el acceso a la documentación
- Los esquemas de respuesta están centralizados en `src/config/swagger.ts` para facilitar el mantenimiento

