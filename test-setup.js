#!/usr/bin/env node

const axios = require('axios');

async function testSetup() {
  console.log('🧪 Testing Smart Waste Management System Setup...\n');

  // Test Backend Health
  try {
    console.log('1. Testing Backend Server...');
    const backendResponse = await axios.get('http://localhost:5000/api/health');
    console.log('   ✅ Backend is running successfully');
    console.log('   📊 Response:', backendResponse.data.message);
  } catch (error) {
    console.log('   ❌ Backend is not responding');
    console.log('   💡 Make sure to run: cd backend && npm run dev');
    return;
  }

  // Test Frontend
  try {
    console.log('\n2. Testing Frontend Server...');
    const frontendResponse = await axios.get('http://localhost:3000');
    console.log('   ✅ Frontend is running successfully');
    console.log('   🌐 Frontend accessible at http://localhost:3000');
  } catch (error) {
    console.log('   ❌ Frontend is not responding');
    console.log('   💡 Make sure to run: cd frontend && npm run dev');
    return;
  }

  // Test API Endpoints
  console.log('\n3. Testing API Endpoints...');
  
  try {
    const authResponse = await axios.post('http://localhost:5000/api/auth/login', {
      email: 'test@test.com',
      password: 'wrongpassword'
    });
  } catch (error) {
    if (error.response && error.response.status === 401) {
      console.log('   ✅ Authentication endpoint is working (401 expected for wrong credentials)');
    } else {
      console.log('   ⚠️  Authentication endpoint issue:', error.message);
    }
  }

  console.log('\n🎉 Setup Test Complete!');
  console.log('\n📋 Next Steps:');
  console.log('   1. Create a .env file in the backend directory');
  console.log('   2. Set up your MongoDB connection string');
  console.log('   3. Register a new user account');
  console.log('   4. Start exploring the application!');
  console.log('\n🌐 Access your application at:');
  console.log('   Frontend: http://localhost:3000');
  console.log('   Backend API: http://localhost:5000');
}

// Run the test
testSetup().catch(console.error);
