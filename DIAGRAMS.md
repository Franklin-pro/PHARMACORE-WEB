# 📊 System Diagrams

## 🏗️ High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         BROWSER                                  │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              PharmaSaaS Frontend (React)                │    │
│  │                                                          │    │
│  │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌────────┐ │    │
│  │  │  Login   │  │ Register │  │Dashboard │  │ Logout │ │    │
│  │  └──────────┘  └──────────┘  └──────────┘  └────────┘ │    │
│  │                                                          │    │
│  │  ┌────────────────────────────────────────────────┐    │    │
│  │  │         Zustand Store (Auth State)             │    │    │
│  │  │  - token, user, tenantId, role                 │    │    │
│  │  └────────────────────────────────────────────────┘    │    │
│  │                                                          │    │
│  │  ┌────────────────────────────────────────────────┐    │    │
│  │  │         Axios (HTTP Client)                    │    │    │
│  │  │  - Auto JWT attachment                         │    │    │
│  │  │  - Error handling                              │    │    │
│  │  └────────────────────────────────────────────────┘    │    │
│  └──────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              │ HTTP + JWT Token                  │
│                              ▼                                   │
└─────────────────────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────────────────────┐
│                    Backend API (Spring Boot)                     │
│                                                                  │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              JWT Authentication Filter                  │    │
│  │  - Validates token                                      │    │
│  │  - Extracts tenant_id                                   │    │
│  │  - Extracts role                                        │    │
│  └────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              ▼                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Controllers (REST API)                     │    │
│  │  /api/auth, /api/medicines, /api/sales                 │    │
│  └────────────────────────────────────────────────────────┘    │
│                              │                                   │
│                              ▼                                   │
│  ┌────────────────────────────────────────────────────────┐    │
│  │              Database (Multi-Tenant)                    │    │
│  │  - Filtered by tenant_id                                │    │
│  └────────────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────────────┘
```

---

## 🔐 Authentication Flow

```
┌─────────┐                                    ┌─────────┐
│ Browser │                                    │ Backend │
└────┬────┘                                    └────┬────┘
     │                                              │
     │  1. POST /api/auth/login                    │
     │     { email, password }                     │
     ├────────────────────────────────────────────>│
     │                                              │
     │                                         2. Validate
     │                                         credentials
     │                                              │
     │                                         3. Generate JWT
     │                                         {
     │                                           tenant_id: "abc123"
     │                                           role: "OWNER"
     │                                           user_id: "1"
     │                                           email: "..."
     │                                           exp: ...
     │                                         }
     │                                              │
     │  4. Response: { token: "eyJ..." }           │
     │<────────────────────────────────────────────┤
     │                                              │
5. Store token in localStorage                     │
     │                                              │
6. Decode JWT & extract:                           │
   - tenant_id                                     │
   - role                                          │
     │                                              │
7. Redirect to role-based dashboard                │
     │                                              │
     │  8. GET /api/medicines                      │
     │     Authorization: Bearer eyJ...            │
     ├────────────────────────────────────────────>│
     │                                              │
     │                                         9. Validate JWT
     │                                         10. Extract tenant_id
     │                                         11. Filter by tenant
     │                                              │
     │  12. Response: [medicines...]               │
     │<────────────────────────────────────────────┤
     │                                              │
```

---

## 🎭 Role-Based Routing

```
                    ┌─────────────┐
                    │   Login     │
                    └──────┬──────┘
                           │
                    JWT Token Received
                           │
                    ┌──────▼──────┐
                    │ Decode Role │
                    └──────┬──────┘
                           │
        ┌──────────────────┼──────────────────┐
        │                  │                  │
        │                  │                  │
   ┌────▼────┐      ┌─────▼─────┐     ┌─────▼─────┐
   │  OWNER  │      │ACCOUNTANT │     │  CASHIER  │
   └────┬────┘      └─────┬─────┘     └─────┬─────┘
        │                 │                  │
        │                 │                  │
   ┌────▼────────┐  ┌────▼────────┐   ┌────▼────────┐
   │   Owner     │  │ Accountant  │   │   Cashier   │
   │ Dashboard   │  │  Dashboard  │   │  Dashboard  │
   │             │  │             │   │             │
   │ - Sales     │  │ - Reports   │   │ - New Sale  │
   │ - Inventory │  │ - Analytics │   │ - History   │
   │ - Reports   │  │ - Revenue   │   │ - Inventory │
   │ - Users     │  │             │   │             │
   └─────────────┘  └─────────────┘   └─────────────┘

        │
        │
   ┌────▼────────┐
   │STORE_KEEPER │
   └─────┬───────┘
         │
   ┌─────▼─────────┐
   │ StoreKeeper   │
   │  Dashboard    │
   │               │
   │ - Inventory   │
   │ - Add Stock   │
   │ - Expiry      │
   └───────────────┘
```

---

## 🔄 Component Hierarchy

```
App
│
├── BrowserRouter
│   │
│   ├── Route: /login
│   │   └── Login
│   │
│   ├── Route: /register
│   │   └── Register
│   │
│   ├── Route: /dashboard/owner (Protected)
│   │   └── PrivateRoute (allowedRoles: ['OWNER'])
│   │       └── OwnerDashboard
│   │           └── DashboardLayout
│   │               ├── Sidebar
│   │               │   ├── Logo
│   │               │   ├── Navigation (role-based)
│   │               │   └── Logout Button
│   │               │
│   │               └── Content
│   │                   ├── Stats Cards
│   │                   │   ├── Card (Total Medicines)
│   │                   │   ├── Card (Low Stock)
│   │                   │   ├── Card (Total Sales)
│   │                   │   └── Card (Expiring)
│   │                   │
│   │                   └── Chart (Sales Trend)
│   │
│   ├── Route: /dashboard/cashier (Protected)
│   │   └── PrivateRoute (allowedRoles: ['CASHIER'])
│   │       └── CashierDashboard
│   │           └── DashboardLayout
│   │               ├── Sidebar
│   │               └── Content
│   │                   ├── Stats Cards
│   │                   └── SaleForm
│   │                       ├── Medicine Select
│   │                       ├── Quantity Input
│   │                       ├── Customer Input
│   │                       └── Submit Button
│   │
│   ├── Route: /dashboard/accountant (Protected)
│   │   └── PrivateRoute (allowedRoles: ['ACCOUNTANT'])
│   │       └── AccountantDashboard
│   │           └── DashboardLayout
│   │               ├── Sidebar
│   │               └── Content
│   │                   ├── Revenue Cards
│   │                   ├── Chart (Revenue)
│   │                   └── SalesTable
│   │
│   └── Route: /dashboard/storekeeper (Protected)
│       └── PrivateRoute (allowedRoles: ['STORE_KEEPER'])
│           └── StoreKeeperDashboard
│               └── DashboardLayout
│                   ├── Sidebar
│                   └── Content
│                       ├── Stats Cards
│                       ├── ExpiryAlerts
│                       ├── MedicineForm
│                       └── StockTable
│                           ├── Table Header
│                           └── Table Rows
│                               ├── Edit Button
│                               └── Delete Button
```

---

## 📦 Data Flow: Making a Sale

```
┌──────────────┐
│   Cashier    │
│  Dashboard   │
└──────┬───────┘
       │
       │ 1. Fills SaleForm
       │    - Select medicine
       │    - Enter quantity
       │    - Enter customer
       │
       ▼
┌──────────────┐
│   SaleForm   │
│  Component   │
└──────┬───────┘
       │
       │ 2. onSubmit(formData)
       │
       ▼
┌──────────────┐
│ salesService │
│   .create()  │
└──────┬───────┘
       │
       │ 3. POST /api/sales
       │    Body: { medicineId, quantity, customerName }
       │
       ▼
┌──────────────┐
│     Axios    │
│ Interceptor  │
└──────┬───────┘
       │
       │ 4. Adds Authorization header
       │    Authorization: Bearer <JWT>
       │
       ▼
┌──────────────┐
│   Backend    │
│     API      │
└──────┬───────┘
       │
       │ 5. Validates JWT
       │ 6. Extracts tenant_id
       │ 7. Creates sale for tenant
       │ 8. Updates medicine stock
       │
       ▼
┌──────────────┐
│   Database   │
└──────┬───────┘
       │
       │ 9. Sale saved
       │
       ▼
┌──────────────┐
│   Response   │
│   200 OK     │
└──────┬───────┘
       │
       │ 10. Success response
       │
       ▼
┌──────────────┐
│   SaleForm   │
│   Component  │
└──────┬───────┘
       │
       │ 11. Shows success message
       │ 12. Resets form
       │ 13. Refreshes data
       │
       ▼
┌──────────────┐
│   Updated    │
│   Dashboard  │
└──────────────┘
```

---

## 🗂️ State Management Flow

```
┌─────────────────────────────────────────────────────────┐
│                    Zustand Store                         │
│                                                          │
│  State:                                                  │
│  ┌────────────────────────────────────────────────┐    │
│  │ token: "eyJ..."                                 │    │
│  │ user: { id, email, role, tenant_id }           │    │
│  │ tenantId: "abc123"                              │    │
│  │ role: "OWNER"                                   │    │
│  └────────────────────────────────────────────────┘    │
│                                                          │
│  Actions:                                                │
│  ┌────────────────────────────────────────────────┐    │
│  │ setAuth(token)                                  │    │
│  │   - Decode JWT                                  │    │
│  │   - Store token in localStorage                 │    │
│  │   - Update state                                │    │
│  │                                                  │    │
│  │ logout()                                        │    │
│  │   - Clear localStorage                          │    │
│  │   - Reset state                                 │    │
│  │                                                  │    │
│  │ initAuth()                                      │    │
│  │   - Check localStorage                          │    │
│  │   - Validate token                              │    │
│  │   - Restore state                               │    │
│  │                                                  │    │
│  │ isAuthenticated()                               │    │
│  │   - Check token exists                          │    │
│  │   - Check not expired                           │    │
│  └────────────────────────────────────────────────┘    │
└─────────────────────────────────────────────────────────┘
                          │
                          │ Used by
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    useAuth Hook                          │
│                                                          │
│  Returns:                                                │
│  - token                                                 │
│  - user                                                  │
│  - tenantId                                              │
│  - role                                                  │
│  - setAuth()                                             │
│  - logout()                                              │
│  - isAuthenticated                                       │
└─────────────────────────────────────────────────────────┘
                          │
                          │ Used by
                          ▼
┌─────────────────────────────────────────────────────────┐
│                    Components                            │
│                                                          │
│  - Login                                                 │
│  - PrivateRoute                                          │
│  - Sidebar                                               │
│  - All Dashboards                                        │
└─────────────────────────────────────────────────────────┘
```

---

## 🎨 UI Component Structure

```
shadcn/ui Base Components
│
├── Button
│   ├── variants: default, destructive, outline, secondary, ghost, link
│   └── sizes: default, sm, lg, icon
│
├── Input
│   └── Standard text input with focus states
│
├── Card
│   ├── Card (container)
│   ├── CardHeader
│   ├── CardTitle
│   ├── CardDescription
│   ├── CardContent
│   └── CardFooter
│
├── Table
│   ├── Table (container)
│   ├── TableHeader
│   ├── TableBody
│   ├── TableRow
│   ├── TableHead
│   └── TableCell
│
└── Alert
    ├── Alert (container)
    ├── AlertTitle
    └── AlertDescription

Custom Business Components
│
├── Layout
│   ├── Sidebar (role-based navigation)
│   ├── DashboardLayout (sidebar + content)
│   └── PrivateRoute (auth guard)
│
├── Forms
│   ├── SaleForm (process sales)
│   ├── MedicineForm (add/edit medicine)
│   └── ExpiryAlerts (show warnings)
│
└── Tables
    ├── StockTable (inventory display)
    └── SalesTable (sales history)
```

---

## 🔐 Security Layers

```
Layer 1: Route Protection
┌─────────────────────────────────────┐
│        PrivateRoute Component        │
│  - Check isAuthenticated             │
│  - Check role matches allowedRoles   │
│  - Redirect if unauthorized          │
└─────────────────────────────────────┘

Layer 2: Component Level
┌─────────────────────────────────────┐
│     Conditional Rendering            │
│  - Hide UI based on role             │
│  - Show/hide actions                 │
│  - Role-specific navigation          │
└─────────────────────────────────────┘

Layer 3: API Level
┌─────────────────────────────────────┐
│      Axios Interceptor               │
│  - Attach JWT to every request       │
│  - Handle 401 errors                 │
│  - Auto-logout on unauthorized       │
└─────────────────────────────────────┘

Layer 4: Backend Validation
┌─────────────────────────────────────┐
│      Backend API                     │
│  - Validate JWT signature            │
│  - Check token expiration            │
│  - Verify role permissions           │
│  - Filter by tenant_id               │
└─────────────────────────────────────┘
```

---

**Visual diagrams to help understand the system architecture**
