# 🚀 Installation & Testing Guide

## Prerequisites

Before you begin, ensure you have:
- Node.js (v18 or higher)
- npm (v9 or higher)
- Backend API running on `http://localhost:8080`

Check versions:
```bash
node --version
npm --version
```

---

## 📦 Installation Steps

### Step 1: Navigate to Frontend Directory

```bash
cd c:\Users\hp\Desktop\franklin-projects\pharmarncy_management_system\frontend
```

### Step 2: Install Dependencies

```bash
npm install
```

This will install:
- React & React DOM
- React Router DOM
- Axios
- Zustand
- JWT Decode
- Recharts
- Lucide React
- Tailwind CSS
- Vite
- And all other dependencies

**Expected time**: 2-3 minutes

### Step 3: Configure Environment

```bash
# Copy the example environment file
copy .env.example .env
```

Edit `.env` file:
```env
VITE_API_URL=http://localhost:8080/api
```

### Step 4: Start Development Server

```bash
npm run dev
```

You should see:
```
  VITE v6.0.1  ready in XXX ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
```

### Step 5: Open in Browser

Visit: `http://localhost:3000`

---

## 🧪 Testing the Application

### Test 1: Registration Flow

1. Navigate to `http://localhost:3000/register`
2. Fill in the form:
   - Pharmacy Name: "Test Pharmacy"
   - Owner Name: "John Doe"
   - Email: "owner@test.com"
   - Password: "password123"
   - Confirm Password: "password123"
3. Click "Create Account"
4. Should redirect to login page

**Expected Result**: ✅ Account created successfully

---

### Test 2: Login Flow

1. Navigate to `http://localhost:3000/login`
2. Enter credentials:
   - Email: "owner@test.com"
   - Password: "password123"
3. Click "Sign In"

**Expected Result**: ✅ Redirected to `/dashboard/owner`

---

### Test 3: Owner Dashboard

After logging in as OWNER:

**Check these elements:**
- ✅ Sidebar shows "PharmaSaaS" logo
- ✅ Role displayed as "OWNER"
- ✅ Navigation items visible:
  - Dashboard
  - Sales
  - Inventory
  - Reports
  - Users
  - Settings
- ✅ Stats cards showing:
  - Total Medicines
  - Low Stock Items
  - Total Sales
  - Expiring Soon
- ✅ Sales trend chart visible
- ✅ Logout button at bottom

---

### Test 4: Cashier Dashboard

1. Logout from owner account
2. Login with cashier credentials
3. Should redirect to `/dashboard/cashier`

**Check these elements:**
- ✅ Sidebar shows cashier navigation:
  - Dashboard
  - New Sale
  - Sales History
  - Inventory
- ✅ Today's sales card
- ✅ Available medicines card
- ✅ New sale form visible
- ✅ Medicine dropdown populated

---

### Test 5: Accountant Dashboard

1. Logout
2. Login with accountant credentials
3. Should redirect to `/dashboard/accountant`

**Check these elements:**
- ✅ Revenue statistics
- ✅ Revenue bar chart
- ✅ Recent sales table
- ✅ Accountant-specific navigation

---

### Test 6: Store Keeper Dashboard

1. Logout
2. Login with store keeper credentials
3. Should redirect to `/dashboard/storekeeper`

**Check these elements:**
- ✅ Inventory table
- ✅ Add Medicine button
- ✅ Expiry alerts (if any)
- ✅ Low stock alerts
- ✅ Edit/Delete actions on medicines

---

### Test 7: Route Protection

**Test unauthorized access:**

1. Logout completely
2. Try to access: `http://localhost:3000/dashboard/owner`
3. **Expected**: Redirected to `/login`

**Test wrong role access:**

1. Login as CASHIER
2. Try to access: `http://localhost:3000/dashboard/owner`
3. **Expected**: Redirected to `/dashboard/cashier`

---

### Test 8: JWT Token Handling

**Check token in browser:**

1. Login successfully
2. Open browser DevTools (F12)
3. Go to Application → Local Storage
4. Check for `token` key
5. Copy token value
6. Go to [jwt.io](https://jwt.io)
7. Paste token
8. **Verify payload contains**:
   - `tenant_id`
   - `role`
   - `email`
   - `user_id`
   - `exp`

---

### Test 9: API Integration

**Check network requests:**

1. Login as any user
2. Open DevTools → Network tab
3. Navigate to dashboard
4. **Verify**:
   - ✅ API calls to `/api/medicines`
   - ✅ API calls to `/api/sales`
   - ✅ All requests have `Authorization: Bearer <token>` header

---

### Test 10: Responsive Design

**Test different screen sizes:**

1. Open DevTools (F12)
2. Toggle device toolbar (Ctrl+Shift+M)
3. Test these sizes:
   - Mobile (375px)
   - Tablet (768px)
   - Desktop (1024px)

**Expected**:
- ✅ Layout adjusts properly
- ✅ Sidebar responsive
- ✅ Tables scrollable on mobile
- ✅ Forms stack on mobile

---

## 🐛 Troubleshooting

### Issue: "npm install" fails

**Solution:**
```bash
# Clear npm cache
npm cache clean --force

# Delete node_modules and package-lock.json
rmdir /s /q node_modules
del package-lock.json

# Reinstall
npm install
```

---

### Issue: "Cannot connect to API"

**Symptoms:**
- Login fails
- Dashboard shows no data
- Console shows network errors

**Solution:**
1. Check backend is running: `http://localhost:8080`
2. Check `.env` file has correct API URL
3. Check CORS is enabled on backend
4. Restart frontend: `npm run dev`

---

### Issue: "Token expired" or "Unauthorized"

**Solution:**
1. Clear localStorage:
   - DevTools → Application → Local Storage
   - Delete `token` key
2. Login again
3. If persists, check backend JWT configuration

---

### Issue: "Role mismatch" or "Wrong dashboard"

**Solution:**
1. Check JWT token payload at [jwt.io](https://jwt.io)
2. Verify `role` field matches expected value:
   - `OWNER`
   - `ACCOUNTANT`
   - `CASHIER`
   - `STORE_KEEPER`
3. Check backend is setting role correctly

---

### Issue: "Blank page" or "White screen"

**Solution:**
1. Check browser console for errors (F12)
2. Common causes:
   - Missing dependencies: `npm install`
   - Build errors: Check terminal
   - JavaScript errors: Check console
3. Try:
   ```bash
   npm run dev
   ```

---

### Issue: "Styles not loading"

**Solution:**
1. Check Tailwind CSS is configured
2. Verify `index.css` imports Tailwind directives
3. Restart dev server:
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

---

## 📊 Performance Testing

### Check Build Size

```bash
npm run build
```

**Expected output:**
```
dist/index.html                   X.XX kB
dist/assets/index-XXXXX.css      XX.XX kB
dist/assets/index-XXXXX.js      XXX.XX kB
```

### Check Load Time

1. Open DevTools → Network tab
2. Reload page
3. Check "Load" time at bottom
4. **Expected**: < 2 seconds on localhost

---

## 🔍 Code Quality Checks

### Check for Console Errors

1. Open DevTools → Console
2. Navigate through all pages
3. **Expected**: No errors (warnings are OK)

### Check for Network Errors

1. Open DevTools → Network tab
2. Navigate through all pages
3. **Expected**: All API calls return 200 or 201

---

## ✅ Final Checklist

Before considering testing complete:

- [ ] All dependencies installed
- [ ] Development server runs without errors
- [ ] Can register new account
- [ ] Can login successfully
- [ ] Owner dashboard loads
- [ ] Cashier dashboard loads
- [ ] Accountant dashboard loads
- [ ] Store keeper dashboard loads
- [ ] Route protection works
- [ ] JWT token stored correctly
- [ ] API calls include Authorization header
- [ ] Logout works
- [ ] Responsive on mobile
- [ ] No console errors
- [ ] All navigation links work

---

## 🎯 Test Scenarios

### Scenario 1: Complete Sale (Cashier)

1. Login as CASHIER
2. Go to dashboard
3. Fill sale form:
   - Select medicine
   - Enter quantity
   - Enter customer name (optional)
4. Click "Complete Sale"
5. **Expected**: Success message, form resets

### Scenario 2: Add Medicine (Store Keeper)

1. Login as STORE_KEEPER
2. Go to dashboard
3. Click "Add Medicine"
4. Fill form:
   - Name: "Aspirin"
   - Category: "Pain Relief"
   - Quantity: 100
   - Price: 5.99
   - Expiry Date: (future date)
5. Click "Add Medicine"
6. **Expected**: Medicine appears in table

### Scenario 3: View Reports (Accountant)

1. Login as ACCOUNTANT
2. Go to dashboard
3. **Expected**:
   - Revenue stats visible
   - Chart displays data
   - Sales table populated

---

## 📝 Test Data

### Sample Users (Create these in backend)

```json
{
  "owner": {
    "email": "owner@pharmacy.com",
    "password": "password123",
    "role": "OWNER"
  },
  "cashier": {
    "email": "cashier@pharmacy.com",
    "password": "password123",
    "role": "CASHIER"
  },
  "accountant": {
    "email": "accountant@pharmacy.com",
    "password": "password123",
    "role": "ACCOUNTANT"
  },
  "storekeeper": {
    "email": "keeper@pharmacy.com",
    "password": "password123",
    "role": "STORE_KEEPER"
  }
}
```

---

## 🚀 Production Build

### Build for Production

```bash
npm run build
```

### Preview Production Build

```bash
npm run preview
```

### Deploy

The `dist/` folder contains production-ready files:
- Upload to web server
- Configure server to serve `index.html` for all routes
- Set environment variables on server

---

## 📞 Support

If you encounter issues:

1. Check this guide first
2. Review [README.md](./README.md)
3. Check [ARCHITECTURE.md](./ARCHITECTURE.md)
4. Verify backend is running correctly

---

## ✨ Success Indicators

You'll know everything is working when:

✅ No console errors  
✅ All pages load quickly  
✅ Navigation works smoothly  
✅ API calls succeed  
✅ Data displays correctly  
✅ Forms submit successfully  
✅ Charts render properly  
✅ Logout works  
✅ Route protection works  

---

**Happy Testing! 🎉**
