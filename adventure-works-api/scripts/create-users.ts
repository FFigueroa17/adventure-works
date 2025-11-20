/**
 * Script para crear usuarios de prueba con roles ADMIN y VENDEDOR
 * Ejecutar con: npx tsx scripts/create-users.ts
 */

import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";

import { db } from "../src/db/connection.ts";
import { roles, users } from "../src/db/schema.ts";

async function createUsers() {
  console.log('🚀 Iniciando creación de usuarios...\n');

  try {
    // 1. Obtener roles existentes
    console.log('📝 Obteniendo roles existentes...');
    
    const existingRoles = await db.select().from(roles);
    const adminRole = existingRoles.find(role => role.name === 'ADMIN');
    const vendorRole = existingRoles.find(role => role.name === 'VENDEDOR');

    if (!adminRole) {
      throw new Error('Rol ADMIN no encontrado en la base de datos');
    }
    if (!vendorRole) {
      throw new Error('Rol VENDEDOR no encontrado en la base de datos');
    }

    console.log('✅ Roles encontrados:');
    console.log(`   - ADMIN: ${adminRole.id}`);
    console.log(`   - VENDEDOR: ${vendorRole.id}\n`);

    // 2. Verificar si los usuarios ya existen
    console.log('🔍 Verificando usuarios existentes...');
    const existingUsers = await db.select().from(users);
    const adminExists = existingUsers.find(user => user.email === 'admin@adventure-works.com');
    const vendorExists = existingUsers.find(user => user.email === 'vendor@adventure-works.com');

    if (adminExists) {
      console.log('⚠️  Usuario ADMIN ya existe, omitiendo...');
    }
    if (vendorExists) {
      console.log('⚠️  Usuario VENDEDOR ya existe, omitiendo...');
    }

    if (adminExists && vendorExists) {
      console.log('\n✅ Ambos usuarios ya existen en la base de datos.');
      console.log('\n🎯 Credenciales existentes:');
      console.log('   ADMIN:');
      console.log('     Email: admin@adventure-works.com');
      console.log('     Password: admin123');
      console.log('   VENDEDOR:');
      console.log('     Email: vendor@adventure-works.com');
      console.log('     Password: vendor123');
      return;
    }

    // 3. Hashear contraseñas
    console.log('🔐 Hasheando contraseñas...');
    const adminPassword = await bcrypt.hash('admin123', 12);
    const vendorPassword = await bcrypt.hash('vendor123', 12);

    // 4. Crear usuario ADMIN (si no existe)
    let adminUser = null;
    if (!adminExists) {
      console.log('👤 Creando usuario ADMIN...');
      adminUser = await db.insert(users).values({
        email: 'admin@adventure-works.com',
        name: 'Administrador',
        passwordHash: adminPassword,
        roleId: adminRole.id,
      }).returning();

      console.log('✅ Usuario ADMIN creado:');
      console.log(`   - Email: admin@adventure-works.com`);
      console.log(`   - Password: admin123`);
      console.log(`   - ID: ${adminUser[0].id}\n`);
    } else {
      adminUser = [adminExists];
      console.log('✅ Usuario ADMIN ya existe\n');
    }

    // 5. Crear usuario VENDEDOR (si no existe)
    let vendorUser = null;
    if (!vendorExists) {
      console.log('👤 Creando usuario VENDEDOR...');
      vendorUser = await db.insert(users).values({
        email: 'vendor@adventure-works.com',
        name: 'Vendedor',
        passwordHash: vendorPassword,
        roleId: vendorRole.id,
      }).returning();

      console.log('✅ Usuario VENDEDOR creado:');
      console.log(`   - Email: vendor@adventure-works.com`);
      console.log(`   - Password: vendor123`);
      console.log(`   - ID: ${vendorUser[0].id}\n`);
    } else {
      vendorUser = [vendorExists];
      console.log('✅ Usuario VENDEDOR ya existe\n');
    }

    // 6. Verificar usuarios creados
    console.log('🔍 Verificando usuarios creados...');
    const allUsers = await db.select().from(users);
    const allRoles = await db.select().from(roles);

    console.log('📊 Resumen:');
    console.log(`   - Total usuarios: ${allUsers.length}`);
    console.log(`   - Total roles: ${allRoles.length}`);
    
    console.log('\n🎯 Credenciales de prueba:');
    console.log('   ADMIN:');
    console.log('     Email: admin@adventure-works.com');
    console.log('     Password: admin123');
    console.log('   VENDEDOR:');
    console.log('     Email: vendor@adventure-works.com');
    console.log('     Password: vendor123');

    console.log('\n✅ ¡Usuarios creados exitosamente!');
    console.log('\n💡 Ahora puedes probar el sistema de autorización:');
    console.log('   1. Inicia el servidor: npm run dev');
    console.log('   2. Haz login con cualquiera de los usuarios');
    console.log('   3. Prueba acceder a diferentes rutas según el rol');

  } catch (error: any) {
    console.error('❌ Error creando usuarios:', error.message);
    
    if (error.code === '23505') {
      console.log('\n💡 Posibles soluciones:');
      console.log('   - Los roles o usuarios ya existen');
      console.log('   - Verifica que la base de datos esté vacía o elimina los datos existentes');
    }
    
    if (error.code === 'ECONNREFUSED') {
      console.log('\n💡 Error de conexión:');
      console.log('   - Verifica que PostgreSQL esté ejecutándose');
      console.log('   - Verifica la URL de conexión en DATABASE_URL');
    }
  }
}

// Ejecutar el script
createUsers().catch(console.error);
