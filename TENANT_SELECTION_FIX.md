# Tenant Selection Fix

## Issue
When selecting a pharmacy tenant after login, the application was not:
1. Properly storing the token in localStorage/sessionStorage
2. Redirecting to the dashboard
3. Handling different response formats from the backend

## Root Causes

### 1. Response Format Handling
The code was checking for `responseData.status === 'OK'` before processing, but the backend might return different formats without this status field. This caused the token extraction to fail.

### 2. Token Extraction Logic
The token extraction had multiple format checks, but they weren't comprehensive enough to handle all possible backend response structures.

### 3. Error Handling
When the response didn't match expected formats, the error wasn't being properly displayed to the user.

### 4. setAuth Function Signature
The `setAuth` function in the auth store expects `(token, userData)` but the Login component was passing a third parameter `rememberMe` which was being ignored.

## Changes Made

### 1. Improved Response Format Handling
```javascript
// Removed the status check condition
// Now processes any response that contains token data

// Added priority order for format detection:
// 1. responseData.data?.token && responseData.data?.tenant (nested format)
// 2. responseData.token && responseData.tenant (direct format)
// 3. responseData.token && responseData.role (token with role, use selected tenant)
```

### 2. Enhanced Token Extraction
```javascript
// Added fallback for temp_token
temp_token: tenantSelectionData.tempToken?.access || 
            tenantSelectionData.tempToken?.refresh || 
            tenantSelectionData.tempToken
```

### 3. Better Error Handling
```javascript
// Added comprehensive error message extraction
let errorMessage = 'Failed to select tenant. Please try again.';

if (err.response?.data?.message) {
  errorMessage = err.response.data.message;
} else if (err.response?.data?.error) {
  errorMessage = err.response.data.error;
} else if (err.message) {
  errorMessage = err.message;
}
```

### 4. Consistent Auth Storage
```javascript
// Fixed setAuth call to use correct signature
await setAuth(token, user); // Removed third parameter

// Consistent storage pattern
if (formData.rememberMe) {
  localStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.setItem('remember_me', 'true');
} else {
  sessionStorage.setItem('token', token);
  localStorage.setItem('user', JSON.stringify(user));
  localStorage.removeItem('remember_me');
}
```

### 5. Added Error State Reset
```javascript
setError(''); // Clear any previous errors before attempting login
```

## Testing Checklist

- [ ] Login with single tenant account
- [ ] Login with multi-tenant account
- [ ] Select first tenant from list
- [ ] Select second tenant from list
- [ ] Verify token is stored in localStorage (if remember me is checked)
- [ ] Verify token is stored in sessionStorage (if remember me is not checked)
- [ ] Verify user data is stored in localStorage
- [ ] Verify tenant_id is stored in localStorage
- [ ] Verify redirect to correct dashboard based on role
- [ ] Test with "Remember Me" checked
- [ ] Test with "Remember Me" unchecked
- [ ] Verify error messages display correctly on failure

## Backend Response Formats Supported

### Format 1: Nested Data
```json
{
  "data": {
    "token": {
      "access": "jwt_token_here",
      "refresh": "refresh_token_here"
    },
    "tenant": {
      "id": "tenant_id",
      "name": "Pharmacy Name",
      "business_type": "RETAIL"
    },
    "role": "OWNER"
  }
}
```

### Format 2: Direct Token and Tenant
```json
{
  "token": {
    "access": "jwt_token_here",
    "refresh": "refresh_token_here"
  },
  "tenant": {
    "id": "tenant_id",
    "name": "Pharmacy Name",
    "business_type": "RETAIL"
  },
  "role": "OWNER"
}
```

### Format 3: Token with Role
```json
{
  "token": "jwt_token_here",
  "role": "OWNER"
}
```

## Notes

- The fix maintains backward compatibility with existing response formats
- Console logs are kept for debugging purposes
- The two-click selection pattern is preserved (select then confirm)
- Profile saving functionality is maintained
- Auth state is properly cleared on error
