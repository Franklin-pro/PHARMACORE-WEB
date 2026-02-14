# PharmaSaaS Frontend Architecture

## 🏗️ System Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     PharmaSaaS Frontend                      │
│                   (Single React Application)                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              │ JWT Token (contains tenant_id)
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      Backend API                             │
│              (Multi-Tenant with tenant_id)                   │
└─────────────────────────────────────────────────────────────┘
```

## 🔐 Authentication Flow

```
1. User Login
   ↓
2. Backend validates credentials
   ↓
3. Backend generates JWT with:
   - tenant_id
   - role
   - user_id
   - email
   ↓
4. Frontend stores token in localStorage
   ↓
5. Zustand store decodes and stores user data
   ↓
6. User redirected to role-specific dashboard
   ↓
7. All API calls include JWT in Authorization header
```

## 🎭 Role-Based Access Control

### Route Protection Matrix

| Route | OWNER | ACCOUNTANT | CASHIER | STORE_KEEPER |
|-------|-------|------------|---------|--------------|
| `/dashboard/owner` | ✅ | ❌ | ❌ | ❌ |
| `/dashboard/accountant` | ❌ | ✅ | ❌ | ❌ |
| `/dashboard/cashier` | ❌ | ❌ | ✅ | ❌ |
| `/dashboard/storekeeper` | ❌ | ❌ | ❌ | ✅ |

### Feature Access Matrix

| Feature | OWNER | ACCOUNTANT | CASHIER | STORE_KEEPER |
|---------|-------|------------|---------|--------------|
| View Dashboard | ✅ | ✅ | ✅ | ✅ |
| Process Sales | ✅ | ❌ | ✅ | ❌ |
| View Reports | ✅ | ✅ | ❌ | ❌ |
| Manage Inventory | ✅ | ❌ | ❌ | ✅ |
| Manage Users | ✅ | ❌ | ❌ | ❌ |
| View Analytics | ✅ | ✅ | ❌ | ❌ |

## 📦 Component Architecture

```
App.jsx (Router)
│
├── Public Routes
│   ├── Login
│   └── Register
│
└── Protected Routes (PrivateRoute wrapper)
    │
    ├── Owner Dashboard
    │   └── DashboardLayout
    │       ├── Sidebar (role-based nav)
    │       └── Content
    │           ├── Stats Cards
    │           ├── Charts (Recharts)
    │           └── Tables
    │
    ├── Accountant Dashboard
    │   └── DashboardLayout
    │       ├── Sidebar
    │       └── Content
    │           ├── Revenue Stats
    │           ├── Charts
    │           └── Sales Table
    │
    ├── Cashier Dashboard
    │   └── DashboardLayout
    │       ├── Sidebar
    │       └── Content
    │           ├── Sale Form
    │           └── Today's Stats
    │
    └── StoreKeeper Dashboard
        └── DashboardLayout
            ├── Sidebar
            └── Content
                ├── Inventory Table
                ├── Medicine Form
                └── Expiry Alerts
```

## 🔄 State Management

### Zustand Store Structure

```javascript
authStore
├── token          // JWT token string
├── user           // Decoded user object
├── tenantId       // Extracted from JWT
├── role           // User role
├── setAuth()      // Set authentication
├── logout()       // Clear authentication
├── initAuth()     // Initialize from localStorage
└── isAuthenticated() // Check auth status
```

### Data Flow

```
Component
    ↓
useAuth Hook
    ↓
Zustand Store
    ↓
localStorage (persistence)
```

## 🌐 API Integration

### Axios Interceptor Flow

```
Component makes API call
    ↓
Axios Request Interceptor
    ├── Get token from localStorage
    ├── Attach to Authorization header
    └── Send request
    ↓
Backend processes request
    ↓
Axios Response Interceptor
    ├── Success → Return data
    └── 401 Error → Logout & redirect to login
    ↓
Component receives response
```

### Service Layer

```
services/
├── api.js              // Base Axios instance
├── auth.service.js     // Login, Register, GetUser
├── medicine.service.js // CRUD operations
└── sales.service.js    // Sales operations
```

## 🎨 UI Component Hierarchy

```
shadcn/ui Components (Reusable)
├── Button
├── Input
├── Card
├── Table
└── Alert

Custom Components (Business Logic)
├── Layout
│   ├── Sidebar (role-based navigation)
│   ├── DashboardLayout
│   └── PrivateRoute (route protection)
│
├── Forms
│   ├── SaleForm
│   ├── MedicineForm
│   └── ExpiryAlerts
│
└── Tables
    ├── StockTable
    └── SalesTable
```

## 🔒 Security Architecture

### Multi-Layer Security

```
1. Route Level
   └── PrivateRoute checks authentication & role

2. Component Level
   └── Conditional rendering based on role

3. API Level
   └── JWT token in every request

4. Store Level
   └── Token validation on initialization
```

### Tenant Isolation

```
JWT Token Structure:
{
  "user_id": "123",
  "email": "user@pharmacy.com",
  "role": "OWNER",
  "tenant_id": "tenant_abc123",  ← Ensures data isolation
  "exp": 1234567890
}

All API requests automatically include this token
Backend filters data by tenant_id
```

## 📊 Data Flow Example: Making a Sale

```
1. Cashier opens dashboard
   └── useAuth() validates token & role

2. Cashier fills sale form
   └── SaleForm component

3. Form submitted
   └── salesService.create(data)

4. Axios interceptor adds JWT
   └── Authorization: Bearer <token>

5. Backend receives request
   ├── Validates JWT
   ├── Extracts tenant_id
   └── Creates sale for that tenant

6. Response returned
   └── Component updates UI

7. Dashboard refreshes
   └── Shows new sale
```

## 🚀 Performance Optimizations

- **Code Splitting**: React Router lazy loading (can be added)
- **State Management**: Zustand (lightweight, no boilerplate)
- **API Calls**: Axios with interceptors (centralized)
- **Styling**: Tailwind CSS (utility-first, tree-shakeable)
- **Build**: Vite (fast HMR, optimized builds)

## 🧪 Testing Strategy (Recommended)

```
Unit Tests
├── Utils (decodeJwt, cn)
├── Services (API calls)
└── Components (UI logic)

Integration Tests
├── Authentication flow
├── Role-based routing
└── API integration

E2E Tests
├── Login → Dashboard flow
├── Sale creation flow
└── Inventory management flow
```

## 📱 Responsive Design

```
Breakpoints (Tailwind)
├── sm: 640px   (Mobile)
├── md: 768px   (Tablet)
├── lg: 1024px  (Desktop)
└── xl: 1280px  (Large Desktop)

Layout Strategy
├── Mobile: Stacked layout, collapsible sidebar
├── Tablet: 2-column grid
└── Desktop: Full sidebar + content area
```

## 🔧 Configuration Files

| File | Purpose |
|------|---------|
| `vite.config.js` | Vite build configuration |
| `tailwind.config.js` | Tailwind CSS customization |
| `postcss.config.js` | PostCSS plugins |
| `.env` | Environment variables |
| `package.json` | Dependencies & scripts |

## 🎯 Best Practices Implemented

✅ Single source of truth (Zustand)  
✅ Separation of concerns (services, components, pages)  
✅ Reusable components (shadcn/ui)  
✅ Type-safe utilities (JWT decoding)  
✅ Centralized API configuration  
✅ Role-based access control  
✅ Secure token handling  
✅ Responsive design  
✅ Clean code structure  

## 🔮 Future Enhancements

- [ ] Token refresh mechanism
- [ ] Real-time notifications (WebSocket)
- [ ] Advanced search & filters
- [ ] Export reports (PDF, Excel)
- [ ] Dark mode support
- [ ] Multi-language support (i18n)
- [ ] Progressive Web App (PWA)
- [ ] Offline support
- [ ] Advanced analytics dashboard
- [ ] Audit logs viewer

---

**Built with ❤️ for Multi-Tenant Pharmacy Management**
