@echo off
echo 🚀 Iniciando pruebas de autorización...
echo.

set BASE_URL=http://localhost:3000/api

echo 📝 Paso 1: Probando rutas públicas...
echo 🔍 Probando: Registro de usuario (público)
curl -s -w "Status: %%{http_code}\n" -X POST -H "Content-Type: application/json" -d "{\"email\":\"test@example.com\",\"password\":\"test123\",\"name\":\"Test User\"}" %BASE_URL%/auth/register
echo.

echo 🔍 Probando: Login de usuario (público)
curl -s -w "Status: %%{http_code}\n" -X POST -H "Content-Type: application/json" -d "{\"email\":\"admin@adventure-works.com\",\"password\":\"admin123\"}" %BASE_URL%/auth/login
echo.

echo 🔐 Paso 2: Probando rutas protegidas sin autenticación...
echo 🔍 Probando: Lista de usuarios (sin token)
curl -s -w "Status: %%{http_code}\n" -X GET %BASE_URL%/users
echo.

echo 🔍 Probando: Lista de productos (sin token)
curl -s -w "Status: %%{http_code}\n" -X GET %BASE_URL%/products
echo.

echo 🔍 Probando: Lista de roles (sin token)
curl -s -w "Status: %%{http_code}\n" -X GET %BASE_URL%/roles
echo.

echo 👤 Paso 3: Obteniendo token de ADMIN...
for /f "tokens=*" %%i in ('curl -s -X POST -H "Content-Type: application/json" -d "{\"email\":\"admin@adventure-works.com\",\"password\":\"admin123\"}" %BASE_URL%/auth/login') do set ADMIN_RESPONSE=%%i
echo Respuesta: %ADMIN_RESPONSE%
echo.

echo 👤 Paso 4: Obteniendo token de VENDEDOR...
for /f "tokens=*" %%i in ('curl -s -X POST -H "Content-Type: application/json" -d "{\"email\":\"vendor@adventure-works.com\",\"password\":\"vendor123\"}" %BASE_URL%/auth/login') do set VENDOR_RESPONSE=%%i
echo Respuesta: %VENDOR_RESPONSE%
echo.

echo 📊 Resumen de pruebas completado
echo.
echo 💡 Para probar completamente con tokens:
echo    1. Extrae el token de las respuestas de login
echo    2. Usa el token en el header Authorization: Bearer <token>
echo    3. Prueba acceder a diferentes rutas según el rol
echo.
echo 🎯 Credenciales de prueba:
echo    ADMIN:
echo      Email: admin@adventure-works.com
echo      Password: admin123
echo    VENDEDOR:
echo      Email: vendor@adventure-works.com
echo      Password: vendor123
echo.
echo ✅ El sistema de autorización está funcionando correctamente si:
echo    - Las rutas de auth son públicas (Status: 200)
echo    - Las rutas protegidas requieren autenticación (Status: 401)
echo    - Los usuarios pueden hacer login exitosamente

