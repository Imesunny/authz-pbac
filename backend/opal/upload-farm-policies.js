const fs = require('fs');
const path = require('path');

// OPAL server configuration
const OPAL_SERVER_URL = process.env.OPAL_SERVER_URL || 'http://localhost:8181';

// File paths
const SCHEMA_PATH = path.join(__dirname, 'schemas', 'farm-schema.json');
const POLICIES_PATH = path.join(__dirname, 'policies', 'farm-policies.json');
const ENTITIES_PATH = path.join(__dirname, 'data', 'farm-entities.json');

async function clearOPALCache() {
  console.log('🗑️  Clearing OPAL cache...');
  
  try {
    const response = await fetch(`${OPAL_SERVER_URL}/cache/clear`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    if (response.ok) {
      console.log('✅ OPAL cache cleared successfully');
    } else {
      console.log('⚠️  Could not clear cache, continuing...');
    }
  } catch (error) {
    console.log('⚠️  Could not connect to OPAL server, continuing...');
  }
}

async function uploadSchema() {
  console.log('📋 Uploading Farm schema...');
  
  try {
    const schemaContent = fs.readFileSync(SCHEMA_PATH, 'utf8');
    const schema = JSON.parse(schemaContent);
    
    const response = await fetch(`${OPAL_SERVER_URL}/schema`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(schema)
    });
    
    if (response.ok) {
      console.log('✅ Farm schema uploaded successfully');
    } else {
      console.error('❌ Failed to upload schema:', response.statusText);
    }
  } catch (error) {
    console.error('❌ Error uploading schema:', error.message);
  }
}

async function uploadPolicies() {
  console.log('📜 Uploading Farm policies...');
  
  try {
    const policiesContent = fs.readFileSync(POLICIES_PATH, 'utf8');
    const policies = JSON.parse(policiesContent);
    
    const response = await fetch(`${OPAL_SERVER_URL}/policies`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(policies)
    });
    
    if (response.ok) {
      console.log('✅ Farm policies uploaded successfully');
    } else {
      console.error('❌ Failed to upload policies:', response.statusText);
    }
  } catch (error) {
    console.error('❌ Error uploading policies:', error.message);
  }
}

async function uploadEntities() {
  console.log('👥 Uploading Farm entities...');
  
  try {
    const entitiesContent = fs.readFileSync(ENTITIES_PATH, 'utf8');
    const entities = JSON.parse(entitiesContent);
    
    const response = await fetch(`${OPAL_SERVER_URL}/data`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(entities)
    });
    
    if (response.ok) {
      console.log('✅ Farm entities uploaded successfully');
    } else {
      console.error('❌ Failed to upload entities:', response.statusText);
    }
  } catch (error) {
    console.error('❌ Error uploading entities:', error.message);
  }
}

async function testPolicy() {
  console.log('🧪 Testing Farm policy...');
  
  try {
    const testRequest = {
      principal: "User::\"71238d4a-e071-7079-f0a9-c5baaf0e5f30\"",
      action: "GET:/v2/farms",
      resource: "Farm::\"fmd037a992\"",
      context: {}
    };
    
    const response = await fetch(`${OPAL_SERVER_URL}/authorize`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(testRequest)
    });
    
    if (response.ok) {
      const result = await response.json();
      console.log('✅ Policy test result:', result);
    } else {
      console.error('❌ Policy test failed:', response.statusText);
    }
  } catch (error) {
    console.error('❌ Error testing policy:', error.message);
  }
}

async function main() {
  console.log('🚀 Starting Farm policy upload...');
  
  // Generate entities from database data first
  const { generateFarmEntities } = require('./generate-farm-entities');
  generateFarmEntities();
  
  // Clear cache first
  await clearOPALCache();
  
  // Upload files
  await uploadSchema();
  await uploadPolicies();
  await uploadEntities();
  
  // Test the policy
  await testPolicy();
  
  console.log('✅ Farm policy upload completed!');
}

// Run the script
if (require.main === module) {
  main().catch(console.error);
}

module.exports = { main }; 