const fs = require('fs');
const path = require('path');

// File paths
const FARM_DATA_PATH = path.join(__dirname, '../pbac-generator/growloc.Farm.json');
const USER_DATA_PATH = path.join(__dirname, '../pbac-generator/growloc.User.json');
const OUTPUT_PATH = path.join(__dirname, 'data/farm-entities.json');

function generateFarmEntities() {
  console.log('🔄 Generating Farm entities from database data...');
  
  try {
    // Read Farm data
    const farmData = JSON.parse(fs.readFileSync(FARM_DATA_PATH, 'utf8'));
    const userData = JSON.parse(fs.readFileSync(USER_DATA_PATH, 'utf8'));
    
    const entities = [];
    
    // Add Application entity
    entities.push({
      "uid": "Application::\"growloc\"",
      "attrs": {},
      "parents": []
    });
    
    // Add Organisation entities from Farm data
    const organisations = new Set();
    farmData.forEach(farm => {
      if (farm.organisationId) {
        organisations.add(farm.organisationId);
      }
    });
    
    organisations.forEach(orgId => {
      entities.push({
        "uid": `Organisation::"${orgId}"`,
        "attrs": {
          "organisationId": orgId,
          "organisationName": `Organisation ${orgId}`
        },
        "parents": ["Application::\"growloc\""]
      });
    });
    
    // Add User entities from User data
    userData.forEach(user => {
      if (user.orgs && user.orgs.length > 0) {
        user.orgs.forEach(org => {
          entities.push({
            "uid": `User::"${user.userId}"`,
            "attrs": {
              "userId": user.userId,
              "organisationId": org.organisationId,
              "assingedRoles": org.assingedRoles || []
            },
            "parents": ["Application::\"growloc\"", `Organisation::"${org.organisationId}"`]
          });
        });
      }
    });
    
    // Add Farm entities from Farm data
    farmData.forEach(farm => {
      entities.push({
        "uid": `Farm::"${farm.farmId}"`,
        "attrs": {
          "farmId": farm.farmId,
          "organisationId": farm.organisationId,
          "name": farm.name,
          "area": farm.area,
          "cultivableArea": farm.cultivableArea,
          "state": farm.state
        },
        "parents": ["Application::\"growloc\"", `Organisation::"${farm.organisationId}"`]
      });
    });
    
    // Write to file
    fs.writeFileSync(OUTPUT_PATH, JSON.stringify(entities, null, 2));
    
    console.log(`✅ Generated ${entities.length} entities:`);
    console.log(`   - ${entities.filter(e => e.uid.startsWith('Application')).length} Application entities`);
    console.log(`   - ${entities.filter(e => e.uid.startsWith('Organisation')).length} Organisation entities`);
    console.log(`   - ${entities.filter(e => e.uid.startsWith('User')).length} User entities`);
    console.log(`   - ${entities.filter(e => e.uid.startsWith('Farm')).length} Farm entities`);
    console.log(`📁 Saved to: ${OUTPUT_PATH}`);
    
  } catch (error) {
    console.error('❌ Error generating entities:', error.message);
  }
}

// Run the script
if (require.main === module) {
  generateFarmEntities();
}

module.exports = { generateFarmEntities }; 