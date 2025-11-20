# DTE (Documento Tributario Electrónico)

## Descripción

El módulo DTE (Documento Tributario Electrónico) gestiona los documentos tributarios electrónicos del sistema, cumpliendo con las normas del Ministerio de Hacienda de El Salvador. Este módulo está diseñado para asociar documentos fiscales a las órdenes de venta del sistema.

## Características

- **Relación 1:1 con Órdenes de Venta**: Cada orden de venta puede tener un único DTE asociado
- **Validación de Documentos Salvadoreños**: Incluye validación de formatos para DUI, NIT y teléfono
- **Tipos de Documento**: Soporta Factura (BILL) y Crédito Fiscal (TAX_CREDIT)
- **Métodos de Pago**: Tarjeta de Crédito, Transferencia y Efectivo
- **Información Completa del Cliente**: Almacena todos los datos necesarios del cliente para el documento tributario

## Estructura de la Entidad

```typescript
{
  id: string (UUID)                    // Identificador único del DTE
  customer: string (nullable)          // Nombre del cliente
  customerEmail: string (nullable)     // Email del cliente
  customerAddress: string (nullable)   // Dirección del cliente
  customerDui: string (nullable)       // DUI formato: ########-#
  customerPhone: string (nullable)     // Teléfono formato: ####-####
  customerNit: string (nullable)       // NIT formato: ####-######-###-#
  payMethod: enum                      // CREDIT_CARD | TRANSFER | CASH
  docType: enum                        // BILL | TAX_CREDIT
  salesOrderId: string (UUID)          // ID de la orden de venta (único)
  createdAt: timestamp                 // Fecha de creación
  updatedAt: timestamp                 // Fecha de actualización
}
```

## Validaciones

### Formatos de Documentos Salvadoreños

- **DUI**: Formato `########-#` (8 dígitos, guion, 1 dígito)
  - Ejemplo: `12345678-9`

- **NIT**: Formato `####-######-###-#` (4 dígitos, guion, 6 dígitos, guion, 3 dígitos, guion, 1 dígito)
  - Ejemplo: `1234-567890-123-4`

- **Teléfono**: Formato `####-####` (4 dígitos, guion, 4 dígitos)
  - Ejemplo: `2222-3333`

### Métodos de Pago

- `CREDIT_CARD`: Pago con tarjeta de crédito
- `TRANSFER`: Transferencia bancaria
- `CASH`: Pago en efectivo

### Tipos de Documento

- `BILL`: Factura simple
- `TAX_CREDIT`: Crédito fiscal (para contribuyentes)

## Endpoints de la API

### Crear DTE

```http
POST /api/dtes
Authorization: Bearer {token}
Content-Type: application/json

{
  "customer": "Juan Pérez",
  "customerEmail": "juan.perez@example.com",
  "customerAddress": "Col. San Benito, San Salvador",
  "customerDui": "12345678-9",
  "customerPhone": "2222-3333",
  "customerNit": "1234-567890-123-4",
  "payMethod": "CASH",
  "docType": "TAX_CREDIT",
  "salesOrderId": "550e8400-e29b-41d4-a716-446655440000"
}
```

### Obtener todos los DTEs

```http
GET /api/dtes?page=1&limit=10&search=Juan&docType=TAX_CREDIT&payMethod=CASH
Authorization: Bearer {token}
```

**Parámetros de consulta:**
- `page`: Número de página (default: 1)
- `limit`: Límite de resultados por página (default: 10, max: 100)
- `search`: Búsqueda por nombre, email, NIT o DUI del cliente
- `docType`: Filtrar por tipo de documento (BILL, TAX_CREDIT)
- `payMethod`: Filtrar por método de pago (CREDIT_CARD, TRANSFER, CASH)
- `salesOrderId`: Filtrar por ID de orden de venta
- `startDate`: Fecha de inicio (ISO 8601)
- `endDate`: Fecha de fin (ISO 8601)

### Obtener DTE por ID

```http
GET /api/dtes/:id
Authorization: Bearer {token}
```

### Obtener DTE por Orden de Venta

```http
GET /api/dtes/by-order/:salesOrderId
Authorization: Bearer {token}
```

### Actualizar DTE

```http
PUT /api/dtes/:id
Authorization: Bearer {token}
Content-Type: application/json

{
  "customer": "Juan Carlos Pérez",
  "payMethod": "CREDIT_CARD"
}
```

### Eliminar DTE

```http
DELETE /api/dtes/:id
Authorization: Bearer {token}
```

## Permisos

Todos los endpoints de DTE requieren autenticación y están disponibles para:
- **ADMIN**: Acceso completo
- **VENDEDOR**: Acceso completo

## Relaciones

### Con Sales Order Header

- **Tipo**: One-to-One (un DTE por orden de venta)
- **Foreign Key**: `salesOrderId`
- **On Delete**: CASCADE (si se elimina la orden de venta, se elimina el DTE)
- **Constraint**: UNIQUE (no se pueden crear múltiples DTEs para la misma orden)

## Ejemplos de Uso

### Crear un DTE con Crédito Fiscal

```javascript
const response = await fetch('/api/dtes', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    customer: "Empresa ABC S.A. de C.V.",
    customerEmail: "contabilidad@empresaabc.com",
    customerAddress: "Blvd. del Hipódromo #123, San Salvador",
    customerNit: "0614-150890-101-2",
    customerPhone: "2222-3333",
    payMethod: "TRANSFER",
    docType: "TAX_CREDIT",
    salesOrderId: "550e8400-e29b-41d4-a716-446655440000"
  })
});
```

### Crear un DTE con Factura Simple

```javascript
const response = await fetch('/api/dtes', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`,
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    customer: "María González",
    customerEmail: "maria.gonzalez@example.com",
    customerAddress: "Col. Escalón, San Salvador",
    customerDui: "03456789-2",
    customerPhone: "7777-8888",
    payMethod: "CASH",
    docType: "BILL",
    salesOrderId: "660e8400-e29b-41d4-a716-446655440001"
  })
});
```

### Buscar DTEs por Rango de Fechas

```javascript
const response = await fetch('/api/dtes?startDate=2024-01-01T00:00:00Z&endDate=2024-01-31T23:59:59Z', {
  method: 'GET',
  headers: {
    'Authorization': `Bearer ${token}`
  }
});
```

## Validaciones y Errores

### Errores Comunes

| Código | Error | Descripción |
|--------|-------|-------------|
| 400 | Validation Error | Datos de entrada inválidos |
| 404 | Not Found | Orden de venta no encontrada |
| 409 | Conflict | Ya existe un DTE para esta orden de venta |
| 401 | Unauthorized | Token de autenticación inválido o expirado |
| 500 | Internal Error | Error interno del servidor |

### Validaciones del Sistema

1. **Orden de Venta Existente**: Verifica que la orden de venta exista antes de crear el DTE
2. **DTE Único por Orden**: No permite crear múltiples DTEs para la misma orden de venta
3. **Formatos de Documentos**: Valida que DUI, NIT y teléfono cumplan con los formatos salvadoreños
4. **Email Válido**: Valida que el email tenga un formato correcto
5. **Valores de Enumeración**: Valida que payMethod y docType sean valores válidos

## Índices de Base de Datos

Para optimizar las consultas, se han creado los siguientes índices:

- `ix_dte_sales_order`: Índice en `salesOrderId`
- `ux_dte_sales_order`: Índice único en `salesOrderId`

## Migración de Base de Datos

Para aplicar los cambios de la base de datos, ejecuta:

```bash
pnpm db:push
```

O para crear una migración:

```bash
pnpm db:migrate
```

## Consideraciones Importantes

1. **Cascade Delete**: Si se elimina una orden de venta, su DTE asociado también será eliminado automáticamente
2. **Campos Opcionales**: Todos los campos del cliente son opcionales (nullable), permitiendo flexibilidad en la captura de datos
3. **Campos Requeridos**: Solo `payMethod`, `docType` y `salesOrderId` son obligatorios
4. **Unicidad**: Una orden de venta solo puede tener un DTE asociado

## Próximas Funcionalidades

Estas funcionalidades podrían implementarse en el futuro:

- Generación de PDF del DTE
- Envío automático al Ministerio de Hacienda
- Firma digital del documento
- Integración con sistemas de facturación electrónica
- Tracking de estado del DTE (pendiente, enviado, aceptado, rechazado)
- Historial de cambios en el DTE

