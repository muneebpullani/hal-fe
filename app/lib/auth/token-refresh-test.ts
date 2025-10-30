/**
 * Test Script for Tenant Token Refresh Implementation
 * 
 * This script helps verify that the token refresh implementation works correctly.
 * Run this in the browser console after implementing the changes.
 */

// Test utility functions
const TokenRefreshTest = {
  // Test 1: Check if utility functions are available
  testUtilityFunctions() {
    console.log('🧪 Testing utility functions...');
    
    try {
      // Check if the utility functions exist
      const { getRefreshToken, useTenantTokenRefresh } = window;
      
      if (typeof getRefreshToken === 'function') {
        console.log('✅ getRefreshToken function is available');
      } else {
        console.log('❌ getRefreshToken function not found');
      }
      
      console.log('✅ Utility functions test completed');
    } catch (error) {
      console.error('❌ Utility functions test failed:', error);
    }
  },

  // Test 2: Check token storage
  testTokenStorage() {
    console.log('🧪 Testing token storage...');
    
    try {
      const authToken = localStorage.getItem('auth_token');
      const refreshToken = localStorage.getItem('refresh_token');
      
      console.log('Auth token exists:', !!authToken);
      console.log('Refresh token exists:', !!refreshToken);
      
      if (authToken) {
        console.log('✅ Auth token found in localStorage');
      } else {
        console.log('⚠️ No auth token found - user may not be logged in');
      }
      
      if (refreshToken) {
        console.log('✅ Refresh token found in localStorage');
      } else {
        console.log('⚠️ No refresh token found - check backend implementation');
      }
      
    } catch (error) {
      console.error('❌ Token storage test failed:', error);
    }
  },

  // Test 3: Check API endpoints
  async testAPIEndpoints() {
    console.log('🧪 Testing API endpoints...');
    
    try {
      const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';
      const authToken = localStorage.getItem('auth_token');
      
      // Test user state endpoint
      const userStateResponse = await fetch(`${baseURL}/me/state`, {
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (userStateResponse.ok) {
        console.log('✅ User state endpoint is accessible');
        const userState = await userStateResponse.json();
        console.log('User state:', userState);
      } else {
        console.log('❌ User state endpoint failed:', userStateResponse.status);
      }
      
      // Test tenant creation endpoint
      const tenantResponse = await fetch(`${baseURL}/tenant/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Test Company',
          slug: 'test-company-' + Date.now(),
          description: 'Test company for token refresh',
          country: 'US',
          tier: 'basic'
        }),
      });
      
      if (tenantResponse.ok) {
        console.log('✅ Tenant creation endpoint is accessible');
        const tenant = await tenantResponse.json();
        console.log('Created tenant:', tenant);
      } else {
        console.log('❌ Tenant creation endpoint failed:', tenantResponse.status);
      }
      
    } catch (error) {
      console.error('❌ API endpoints test failed:', error);
    }
  },

  // Test 4: Check React Query cache
  testReactQueryCache() {
    console.log('🧪 Testing React Query cache...');
    
    try {
      // Check if React Query is available
      if (window.__REACT_QUERY_CLIENT__) {
        console.log('✅ React Query client is available');
        
        const queryClient = window.__REACT_QUERY_CLIENT__;
        const cache = queryClient.getQueryCache();
        const queries = cache.getAll();
        
        console.log(`Found ${queries.length} queries in cache`);
        
        // Check for user state query
        const userStateQuery = queries.find(q => 
          q.queryKey.includes('user-state')
        );
        
        if (userStateQuery) {
          console.log('✅ User state query found in cache');
          console.log('User state data:', userStateQuery.state.data);
        } else {
          console.log('⚠️ User state query not found in cache');
        }
        
      } else {
        console.log('⚠️ React Query client not found');
      }
      
    } catch (error) {
      console.error('❌ React Query cache test failed:', error);
    }
  },

  // Test 5: Simulate tenant creation flow
  async simulateTenantCreation() {
    console.log('🧪 Simulating tenant creation flow...');
    
    try {
      const baseURL = import.meta.env.VITE_API_BASE_URL || '/api';
      const authToken = localStorage.getItem('auth_token');
      const refreshToken = localStorage.getItem('refresh_token');
      
      if (!authToken) {
        console.log('❌ No auth token found - please log in first');
        return;
      }
      
      // Step 1: Create tenant
      console.log('Step 1: Creating tenant...');
      const tenantResponse = await fetch(`${baseURL}/tenant/`, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${authToken}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          name: 'Test Company ' + Date.now(),
          slug: 'test-company-' + Date.now(),
          description: 'Test company for token refresh',
          country: 'US',
          tier: 'basic'
        }),
      });
      
      if (!tenantResponse.ok) {
        console.log('❌ Tenant creation failed:', tenantResponse.status);
        return;
      }
      
      const tenant = await tenantResponse.json();
      console.log('✅ Tenant created:', tenant);
      
      // Step 2: Refresh token
      if (refreshToken) {
        console.log('Step 2: Refreshing token...');
        const refreshResponse = await fetch(`${baseURL}/auth/dashboard/refresh-tenant-token`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            refresh_token: refreshToken
          }),
        });
        
        if (refreshResponse.ok) {
          const newTokens = await refreshResponse.json();
          console.log('✅ Token refreshed successfully');
          
          // Update localStorage
          localStorage.setItem('auth_token', newTokens.access_token);
          console.log('✅ Auth token updated in localStorage');
          
        } else {
          console.log('❌ Token refresh failed:', refreshResponse.status);
        }
      } else {
        console.log('⚠️ No refresh token found - skipping token refresh');
      }
      
      // Step 3: Test API access with new token
      console.log('Step 3: Testing API access...');
      const newAuthToken = localStorage.getItem('auth_token');
      const testResponse = await fetch(`${baseURL}/me/state`, {
        headers: {
          'Authorization': `Bearer ${newAuthToken}`,
          'Content-Type': 'application/json',
        },
      });
      
      if (testResponse.ok) {
        const userState = await testResponse.json();
        console.log('✅ API access successful with refreshed token');
        console.log('User state:', userState);
      } else {
        console.log('❌ API access failed:', testResponse.status);
      }
      
    } catch (error) {
      console.error('❌ Tenant creation simulation failed:', error);
    }
  },

  // Run all tests
  async runAllTests() {
    console.log('🚀 Starting Tenant Token Refresh Tests...\n');
    
    this.testUtilityFunctions();
    console.log('');
    
    this.testTokenStorage();
    console.log('');
    
    await this.testAPIEndpoints();
    console.log('');
    
    this.testReactQueryCache();
    console.log('');
    
    await this.simulateTenantCreation();
    console.log('');
    
    console.log('🎉 All tests completed!');
  }
};

// Make it available globally for easy testing
window.TokenRefreshTest = TokenRefreshTest;

// Auto-run tests if in development
if (import.meta.env.DEV) {
  console.log('🔧 Development mode detected - Token refresh tests available');
  console.log('Run TokenRefreshTest.runAllTests() to test the implementation');
}

export default TokenRefreshTest;




