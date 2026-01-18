// Check Firebase configuration for Tirano-1
const path = require('path');
const fs = require('fs');

const checkConfig = () => {
  console.log('🔍 Checking Tirano-1 Firebase configuration...\n');
  
  const envPath = path.join(__dirname, '../.env.local');
  
  if (fs.existsSync(envPath)) {
    console.log('✅ Found .env.local file');
    const envContent = fs.readFileSync(envPath, 'utf8');
    const projectIdMatch = envContent.match(/FIREBASE_PROJECT_ID=(.+)/);
    
    if (projectIdMatch) {
      const projectId = projectIdMatch[1].trim();
      console.log(`📋 Tirano-1 Firebase Project ID: ${projectId}`);
    } else {
      console.log('❌ No FIREBASE_PROJECT_ID found in .env.local');
    }
  } else {
    console.log('❌ No .env.local file found in Tirano-1');
  }
};

checkConfig();
