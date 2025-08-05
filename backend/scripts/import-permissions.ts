import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PermissionImportService } from '../src/authorization/services/permission-import.service';

async function importPermissions() {
  const app = await NestFactory.createApplicationContext(AppModule);
  const permissionImportService = app.get(PermissionImportService);

  try {
    console.log('Starting permission import from CSV...');
    await permissionImportService.importPermissionsFromCsv();
    console.log('✅ Permissions imported successfully!');
    
    // Test getting permissions
    const allPermissions = await permissionImportService.getAllPermissions();
    console.log(`📊 Total permissions imported: ${allPermissions.length}`);
    
    const farmPermissions = await permissionImportService.getPermissionsByEntity('Farm');
    console.log(`🌾 Farm permissions: ${farmPermissions.length}`);
    
    const userPermissions = await permissionImportService.getPermissionsByEntity('User');
    console.log(`👥 User permissions: ${userPermissions.length}`);
    
    const analyticsPermissions = await permissionImportService.getPermissionsByEntity('Analytics');
    console.log(`📈 Analytics permissions: ${analyticsPermissions.length}`);
    
  } catch (error) {
    console.error('❌ Error importing permissions:', error);
  } finally {
    await app.close();
  }
}

importPermissions(); 