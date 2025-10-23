# Configuración del Puerto

## Puerto por Defecto: 3001

Este proyecto está configurado para correr en el puerto **3001** por defecto.

## Cómo Configurar

### Opción 1: Usar archivo .env (Recomendado)

Crea un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
PORT=3001
NODE_ENV=development
DATABASE_URL=postgresql://user:password@localhost:5432/mh_simulator
```

### Opción 2: Variable de entorno del sistema

Puedes establecer la variable de entorno `PORT` en tu sistema:

**Windows (PowerShell):**
```powershell
$env:PORT=3001
```

**Linux/Mac:**
```bash
export PORT=3001
```

## Verificación

Cuando inicies el servidor, deberías ver:

```
Listening: http://localhost:3001
```

## Nota

El archivo `.env` está en `.gitignore` por razones de seguridad. Usa `.env.example` como plantilla.

