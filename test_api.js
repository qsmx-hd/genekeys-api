const axios = require('axios');

const BASE_URL = 'http://localhost:8001/api';

// Test data
const testBirthData = {
  name: 'John Doe',
  day: 15,
  month: 6,
  year: 1990,
  hour: 14,
  minute: 30,
  city: 'New York',
  language: 'English'
};

/**
 * Test the health endpoint
 */
async function testHealth() {
  try {
    console.log('🏥 Testing health endpoint...');
    const response = await axios.get('http://localhost:8001/health');
    console.log('✅ Health check passed:', response.data);
    return true;
  } catch (error) {
    console.error('❌ Health check failed:', error.message);
    return false;
  }
}

/**
 * Test profile generation via POST
 */
async function testPostProfileGeneration() {
  try {
    console.log('\n📝 Testing POST profile generation...');
    const response = await axios.post(`${BASE_URL}/gene-keys/submit-birth-data`, testBirthData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('✅ POST profile generation successful');
    console.log('Profile ID:', response.data.data.id);
    console.log('Life Work:', response.data.data.life_work.name);
    console.log('Evolution:', response.data.data.evolution.name);
    console.log('Radiance:', response.data.data.radiance.name);
    console.log('Purpose:', response.data.data.purpose.name);
    
    return response.data.data.id;
  } catch (error) {
    console.error('❌ POST profile generation failed:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Test profile generation via GET
 */
async function testGetProfileGeneration() {
  try {
    console.log('\n📝 Testing GET profile generation...');
    const params = new URLSearchParams(testBirthData);
    const response = await axios.get(`${BASE_URL}/gene-keys/submit-birth-data?${params}`);
    
    console.log('✅ GET profile generation successful');
    console.log('Profile ID:', response.data.data.id);
    console.log('Life Work:', response.data.data.life_work.name);
    
    return response.data.data.id;
  } catch (error) {
    console.error('❌ GET profile generation failed:', error.response?.data || error.message);
    return null;
  }
}

/**
 * Test getting profile by ID
 */
async function testGetProfileById(profileId) {
  if (!profileId) {
    console.log('\n⏭️ Skipping get profile by ID test (no profile ID)');
    return;
  }

  try {
    console.log(`\n🔍 Testing get profile by ID (${profileId})...`);
    const response = await axios.get(`${BASE_URL}/gene-keys/${profileId}`);
    
    console.log('✅ Get profile by ID successful');
    console.log('Profile Name:', response.data.data.name);
    console.log('Status:', response.data.data.status);
    
    return true;
  } catch (error) {
    console.error('❌ Get profile by ID failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Test listing all profiles
 */
async function testListProfiles() {
  try {
    console.log('\n📋 Testing list profiles...');
    const response = await axios.get(`${BASE_URL}/gene-keys/`);
    
    console.log('✅ List profiles successful');
    console.log('Total profiles:', response.data.data.total);
    console.log('Current page:', response.data.data.current_page);
    console.log('Profiles on page:', response.data.data.data.length);
    
    return true;
  } catch (error) {
    console.error('❌ List profiles failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Test getting statistics
 */
async function testGetStats() {
  try {
    console.log('\n📊 Testing get statistics...');
    const response = await axios.get(`${BASE_URL}/gene-keys/stats`);
    
    console.log('✅ Get statistics successful');
    console.log('Total profiles:', response.data.data.total_profiles);
    console.log('Completed profiles:', response.data.data.completed_profiles);
    console.log('Failed profiles:', response.data.data.failed_profiles);
    console.log('Success rate:', response.data.data.success_rate + '%');
    
    return true;
  } catch (error) {
    console.error('❌ Get statistics failed:', error.response?.data || error.message);
    return false;
  }
}

/**
 * Test validation errors
 */
async function testValidationErrors() {
  try {
    console.log('\n🚫 Testing validation errors...');
    
    // Test with invalid data
    const invalidData = {
      name: '', // Empty name
      day: 32,  // Invalid day
      month: 13, // Invalid month
      year: 1800, // Invalid year
      hour: 25, // Invalid hour
      minute: 60, // Invalid minute
      city: '', // Empty city
      language: 'InvalidLanguage' // Invalid language
    };
    
    const response = await axios.post(`${BASE_URL}/gene-keys/submit-birth-data`, invalidData, {
      headers: {
        'Content-Type': 'application/json'
      }
    });
    
    console.log('❌ Validation test failed - should have returned 422');
    return false;
  } catch (error) {
    if (error.response?.status === 422) {
      console.log('✅ Validation errors working correctly');
      console.log('Validation errors:', Object.keys(error.response.data.errors));
      return true;
    } else {
      console.error('❌ Unexpected error in validation test:', error.response?.data || error.message);
      return false;
    }
  }
}

/**
 * Test 404 error
 */
async function test404Error() {
  try {
    console.log('\n🔍 Testing 404 error...');
    const response = await axios.get(`${BASE_URL}/gene-keys/99999`);
    
    console.log('❌ 404 test failed - should have returned 404');
    return false;
  } catch (error) {
    if (error.response?.status === 404) {
      console.log('✅ 404 error working correctly');
      return true;
    } else {
      console.error('❌ Unexpected error in 404 test:', error.response?.data || error.message);
      return false;
    }
  }
}

/**
 * Run all tests
 */
async function runAllTests() {
  console.log('🚀 Starting Gene Keys API Tests\n');
  console.log('=' .repeat(50));
  
  const results = {
    health: false,
    postGeneration: false,
    getGeneration: false,
    getById: false,
    listProfiles: false,
    getStats: false,
    validation: false,
    notFound: false
  };
  
  // Test health endpoint
  results.health = await testHealth();
  
  if (!results.health) {
    console.log('\n❌ Server is not running. Please start the server first:');
    console.log('npm start');
    return;
  }
  
  // Test profile generation
  const postProfileId = await testPostProfileGeneration();
  results.postGeneration = postProfileId !== null;
  
  const getProfileId = await testGetProfileGeneration();
  results.getGeneration = getProfileId !== null;
  
  // Test other endpoints
  results.getById = await testGetProfileById(postProfileId || getProfileId);
  results.listProfiles = await testListProfiles();
  results.getStats = await testGetStats();
  results.validation = await testValidationErrors();
  results.notFound = await test404Error();
  
  // Print summary
  console.log('\n' + '=' .repeat(50));
  console.log('📊 Test Results Summary:');
  console.log('=' .repeat(50));
  
  Object.entries(results).forEach(([test, passed]) => {
    const status = passed ? '✅ PASS' : '❌ FAIL';
    const testName = test.replace(/([A-Z])/g, ' $1').toLowerCase();
    console.log(`${status} ${testName}`);
  });
  
  const passedTests = Object.values(results).filter(Boolean).length;
  const totalTests = Object.keys(results).length;
  
  console.log('\n' + '=' .repeat(50));
  console.log(`🎯 Overall: ${passedTests}/${totalTests} tests passed`);
  
  if (passedTests === totalTests) {
    console.log('🎉 All tests passed! API is working correctly.');
  } else {
    console.log('⚠️ Some tests failed. Check the output above for details.');
  }
}

// Run tests if this file is executed directly
if (require.main === module) {
  runAllTests().catch(console.error);
}

module.exports = {
  testHealth,
  testPostProfileGeneration,
  testGetProfileGeneration,
  testGetProfileById,
  testListProfiles,
  testGetStats,
  testValidationErrors,
  test404Error,
  runAllTests
};
