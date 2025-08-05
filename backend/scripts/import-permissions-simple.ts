import { PrismaClient } from '@prisma/client';
import * as fs from 'fs';
import * as path from 'path';
import * as csv from 'csv-parser';

const prisma = new PrismaClient();

interface CsvPermission {
  'Permission Name': string;
  'REAL Database Entity': string;
  'HTTP Verb': string;
  'HTTP URL': string;
  'OWNER': string;
  'ADMIN': string;
  'FARM_MANAGER': string;
  'AGRONOMIST': string;
  'VIEWER': string;
}

async function importPermissionsFromCsv() {
  const csvPath = path.join(__dirname, '../opal/generated/permission-matrix.csv');
  
  if (!fs.existsSync(csvPath)) {
    throw new Error(`CSV file not found at: ${csvPath}`);
  }

  const permissions: CsvPermission[] = [];

  return new Promise<void>((resolve, reject) => {
    fs.createReadStream(csvPath)
      .pipe(csv())
      .on('data', (data: CsvPermission) => {
        permissions.push(data);
      })
      .on('end', async () => {
        try {
          await processPermissions(permissions);
          console.log(`✅ Successfully imported ${permissions.length} permissions`);
          resolve();
        } catch (error) {
          console.error('❌ Error importing permissions:', error);
          reject(error);
        }
      })
      .on('error', (error) => {
        console.error('❌ Error reading CSV file:', error);
        reject(error);
      });
  });
}

async function processPermissions(permissions: CsvPermission[]): Promise<void> {
  for (const permission of permissions) {
    console.log(`Processing: ${permission['Permission Name']}`);
    
    // Create or update permission
    const permissionRecord = await prisma.permission.upsert({
      where: {
        name: permission['Permission Name'],
      },
      update: {
        entity: permission['REAL Database Entity'],
        httpVerb: permission['HTTP Verb'],
        httpUrl: permission['HTTP URL'],
      },
      create: {
        name: permission['Permission Name'],
        entity: permission['REAL Database Entity'],
        httpVerb: permission['HTTP Verb'],
        httpUrl: permission['HTTP URL'],
      },
    });

    // Create role permissions
    const roles = ['OWNER', 'ADMIN', 'FARM_MANAGER', 'AGRONOMIST', 'VIEWER'];
    
    for (const role of roles) {
      const effect = permission[role as keyof CsvPermission] as string;
      
      if (effect && (effect.toLowerCase() === 'allow' || effect.toLowerCase() === 'deny')) {
        await prisma.rolePermission.upsert({
          where: {
            permissionId_role: {
              permissionId: permissionRecord.id,
              role: role,
            },
          },
          update: {
            effect: effect.toLowerCase(),
          },
          create: {
            permissionId: permissionRecord.id,
            role: role,
            effect: effect.toLowerCase(),
          },
        });
      }
    }
  }
}

async function main() {
  try {
    console.log('🚀 Starting permission import from CSV...');
    await importPermissionsFromCsv();
    
    // Test getting permissions
    const allPermissions = await prisma.permission.findMany({
      include: {
        rolePermissions: true,
      },
    });
    console.log(`📊 Total permissions in database: ${allPermissions.length}`);
    
    const farmPermissions = await prisma.permission.findMany({
      where: { entity: 'Farm' },
    });
    console.log(`🌾 Farm permissions: ${farmPermissions.length}`);
    
    const userPermissions = await prisma.permission.findMany({
      where: { entity: 'User' },
    });
    console.log(`👥 User permissions: ${userPermissions.length}`);
    
    const analyticsPermissions = await prisma.permission.findMany({
      where: { entity: 'Analytics' },
    });
    console.log(`📈 Analytics permissions: ${analyticsPermissions.length}`);
    
  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await prisma.$disconnect();
  }
}

main(); 