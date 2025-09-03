// Test file to verify API endpoints are working
// This can be removed in production

import { apiClient } from './client';

export async function testUserStateEndpoint() {
  try {
    console.log('🧪 Testing /me/state endpoint...');
    const response = await apiClient.get('/me/state');
    console.log('✅ User state response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ User state endpoint failed:', error);
    throw error;
  }
}

export async function testSlugCheckEndpoint(slug: string) {
  try {
    console.log(`🧪 Testing /check-slug/${slug} endpoint...`);
    const response = await apiClient.get(`/check-slug/${slug}`);
    console.log('✅ Slug check response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Slug check endpoint failed:', error);
    throw error;
  }
}

export async function testCreateTenantEndpoint(tenantData: any) {
  try {
    console.log('🧪 Testing /tenants endpoint...');
    const response = await apiClient.post('/tenants', tenantData);
    console.log('✅ Create tenant response:', response.data);
    return response.data;
  } catch (error) {
    console.error('❌ Create tenant endpoint failed:', error);
    throw error;
  }
}

// Test all endpoints
export async function testAllEndpoints() {
  console.log('🚀 Starting API endpoint tests...');
  
  try {
    // Test user state
    await testUserStateEndpoint();
    
    // Test slug check
    await testSlugCheckEndpoint('test-company');
    
    console.log('✅ All endpoint tests completed successfully!');
  } catch (error) {
    console.error('❌ Some endpoint tests failed:', error);
  }
}
