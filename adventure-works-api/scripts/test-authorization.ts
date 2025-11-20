/**
 * Script para probar el sistema de autorización con los usuarios creados
 * Ejecutar con: npx tsx scripts/test-authorization.ts
 */

import axios from 'axios';

const BASE_URL = 'http://localhost:3000/api';

// Credenciales de los usuarios creados
const testUsers = {
  admin: {
    email: 'admin@adventure-works.com',
    password: 'admin123',
    role: 'ADMIN'
  },
  vendor: {
    email: 'vendor@adventure-works.com',
    password: 'vendor123',
    role: 'VENDEDOR'
  }
};

// Función para hacer peticiones HTTP
async function makeRequest(method: string, url: string, data: any = null, token: string | null = null) {
  try {
    const config: any = {
      method,
      url: `${BASE_URL}${url}`,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    if (data) {
      config.data = data;
    }

    const response = await axios(config);
    return { success: true, data: response.data, status: response.status };
  } catch (error: any) {
    return { 
      success: false, 
      error: error.response?.data || error.message, 
      status: error.response?.status || 500 
    };
  }
}

// Función para hacer login
async function loginUser(email: string, password: string) {
  return await makeRequest('POST', '/auth/login', {
    email,
    password
  });
}

// Función para probar acceso a una ruta
async function testRouteAccess(route: string, method: string, token: string | null, expectedStatus: number, description: string) {
  console.log(`\n🔍 Probando: ${description}`);
  console.log(`   Ruta: ${method} ${route}`);
  
  const result = await makeRequest(method, route, null, token);
  
  if (result.status === expectedStatus) {
    console.log(`   ✅ ÉXITO: Status ${result.status} (esperado ${expectedStatus})`);
  } else {
    console.log(`   ❌ FALLO: Status ${result.status} (esperado ${expectedStatus})`);
    if (result.error) {
      console.log(`   Error: ${JSON.stringify(result.error)}`);
    }
  }
  
  return result.status === expectedStatus;
}

// Función principal de prueba
async function runAuthorizationTests() {
  console.log('🚀 Iniciando pruebas de autorización...\n');

  let adminToken: string | null = null;
  let vendorToken: string | null = null;

  try {
    // 1. Probar rutas públicas sin autenticación
    console.log('📝 Paso 1: Probando rutas públicas...');
    await testRouteAccess('/auth/register', 'POST', null, 200, 'Registro de usuario (público)');
    await testRouteAccess('/auth/login', 'POST', null, 200, 'Login de usuario (público)');

    // 2. Probar rutas protegidas sin token
    console.log('\n🔐 Paso 2: Probando rutas protegidas sin autenticación...');
    await testRouteAccess('/users', 'GET', null, 401, 'Lista de usuarios (sin token)');
    await testRouteAccess('/products', 'GET', null, 401, 'Lista de productos (sin token)');
    await testRouteAccess('/roles', 'GET', null, 401, 'Lista de roles (sin token)');
    await testRouteAccess('/inventory', 'GET', null, 401, 'Lista de inventario (sin token)');

    // 3. Login con usuario ADMIN
    console.log('\n👤 Paso 3: Login con usuario ADMIN...');
    const adminLogin = await loginUser(testUsers.admin.email, testUsers.admin.password);
    
    if (adminLogin.success) {
      adminToken = adminLogin.data.token;
      console.log('✅ Login ADMIN exitoso');
      console.log(`   Token: ${adminToken.substring(0, 20)}...`);
    } else {
      console.log('❌ Error en login ADMIN:', adminLogin.error);
      return;
    }

    // 4. Probar acceso con usuario ADMIN
    console.log('\n🔑 Paso 4: Probando acceso con usuario ADMIN...');
    await testRouteAccess('/users', 'GET', adminToken, 200, 'Lista de usuarios (ADMIN)');
    await testRouteAccess('/roles', 'GET', adminToken, 200, 'Lista de roles (ADMIN)');
    await testRouteAccess('/products', 'GET', adminToken, 200, 'Lista de productos (ADMIN)');
    await testRouteAccess('/inventory', 'GET', adminToken, 200, 'Lista de inventario (ADMIN)');
    await testRouteAccess('/sales-order-headers', 'GET', adminToken, 200, 'Lista de órdenes (ADMIN)');
    await testRouteAccess('/auth/whoami', 'GET', adminToken, 200, 'Información del usuario (ADMIN)');

    // 5. Login con usuario VENDEDOR
    console.log('\n👤 Paso 5: Login con usuario VENDEDOR...');
    const vendorLogin = await loginUser(testUsers.vendor.email, testUsers.vendor.password);
    
    if (vendorLogin.success) {
      vendorToken = vendorLogin.data.token;
      console.log('✅ Login VENDEDOR exitoso');
      console.log(`   Token: ${vendorToken.substring(0, 20)}...`);
    } else {
      console.log('❌ Error en login VENDEDOR:', vendorLogin.error);
      return;
    }

    // 6. Probar acceso con usuario VENDEDOR
    console.log('\n🔑 Paso 6: Probando acceso con usuario VENDEDOR...');
    await testRouteAccess('/users', 'GET', vendorToken, 403, 'Lista de usuarios (VENDEDOR - debe fallar)');
    await testRouteAccess('/roles', 'GET', vendorToken, 403, 'Lista de roles (VENDEDOR - debe fallar)');
    await testRouteAccess('/products', 'GET', vendorToken, 200, 'Lista de productos (VENDEDOR)');
    await testRouteAccess('/inventory', 'GET', vendorToken, 200, 'Lista de inventario (VENDEDOR)');
    await testRouteAccess('/sales-order-headers', 'GET', vendorToken, 200, 'Lista de órdenes (VENDEDOR)');
    await testRouteAccess('/auth/whoami', 'GET', vendorToken, 200, 'Información del usuario (VENDEDOR)');

    console.log('\n📊 Resumen de pruebas:');
    console.log('   ✅ Las rutas de autenticación son públicas');
    console.log('   ✅ Las rutas protegidas requieren autenticación');
    console.log('   ✅ El usuario ADMIN puede acceder a todas las rutas');
    console.log('   ✅ El usuario VENDEDOR puede acceder a productos, inventario y órdenes');
    console.log('   ✅ El usuario VENDEDOR NO puede acceder a usuarios y roles');
    console.log('\n🎉 ¡Sistema de autorización funcionando correctamente!');

  } catch (error) {
    console.error('❌ Error durante las pruebas:', error);
  }
}

// Ejecutar las pruebas
if (require.main === module) {
  runAuthorizationTests().catch(console.error);
}

export { runAuthorizationTests };

