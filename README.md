# PharmaSaaS Frontend

Multi-Tenant Pharmacy Management System Frontend built with React, Vite, Tailwind CSS, and shadcn/ui.

## Features

- **Multi-Tenant Architecture**: Single frontend for all pharmacies
- **Role-Based Access Control**: OWNER, ACCOUNTANT, CASHIER, STORE_KEEPER
- **JWT Authentication**: Secure token-based authentication
- **Tenant Isolation**: tenant_id extracted from JWT token
- **Responsive UI**: Built with Tailwind CSS and shadcn/ui
- **State Management**: Zustand for global state
- **API Integration**: Axios with automatic JWT attachment

## Tech Stack

- React 18
- Vite
- Tailwind CSS
- shadcn/ui
- Axios
- Zustand
- React Router DOM
- Recharts
- Lucide React Icons

## Project Structure

```
frontend/
├── src/
│   ├── main.jsx                 # Entry point
│   ├── App.jsx                  # Main app with routing
│   │
│   ├── pages/
│   │   ├── Login.jsx
│   │   ├── Register.jsx
│   │   └── dashboard/
│   │       ├── owner/
│   │       ├── cashier/
│   │       ├── accountant/
│   │       └── storekeeper/
│   │
│   ├── components/
│   │   ├── layout/              # Sidebar, DashboardLayout, PrivateRoute
│   │   ├── ui/                  # shadcn components
│   │   ├── tables/              # StockTable, SalesTable
│   │   └── forms/               # SaleForm, MedicineForm, ExpiryAlerts
│   │
│   ├── services/
│   │   ├── api.js               # Axios instance with interceptors
│   │   ├── auth.service.js
│   │   ├── medicine.service.js
│   │   └── sales.service.js
│   │
│   ├── store/
│   │   └── auth.store.js        # Zustand auth store
│   │
│   ├── hooks/
│   │   └── useAuth.js
│   │
│   └── utils/
│       ├── decodeJwt.js         # JWT decoding utilities
│       └── cn.js                # className utility
│
├── index.html
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── package.json
```

## Setup Instructions

### 1. Install Dependencies

```bash
cd frontend
npm install
```

### 2. Environment Configuration

Create a `.env` file:

```bash
cp .env.example .env
```

Update the API URL if needed:

```
VITE_API_URL=http://localhost:8080/api
```

### 3. Run Development Server

```bash
npm run dev
```

The app will be available at `http://localhost:3000`

### 4. Build for Production

```bash
npm run build
```

## Authentication Flow

1. User logs in with email and password
2. Backend returns JWT token containing:
   - `tenant_id`
   - `role`
   - `user_id`
   - `email`
3. Token is stored in localStorage
4. Axios interceptor automatically attaches token to all requests
5. User is redirected to role-specific dashboard

## Role-Based Dashboards

### OWNER
- Full system overview
- Sales analytics
- Inventory management
- User management
- Reports and charts

### ACCOUNTANT
- Revenue reports
- Sales analytics
- Financial charts
- Transaction history

### CASHIER
- Point of sale
- New sale form
- Sales history
- Available inventory

### STORE_KEEPER
- Inventory management
- Add/Edit medicines
- Stock alerts
- Expiry alerts

## Route Protection

All dashboard routes are protected using the `PrivateRoute` component:

```jsx
<PrivateRoute allowedRoles={['OWNER']}>
  <OwnerDashboard />
</PrivateRoute>
```

- Checks if user is authenticated
- Validates user role
- Redirects to login if not authenticated
- Redirects to appropriate dashboard if wrong role

## API Integration

All API calls automatically include JWT token:

```javascript
// Axios interceptor in api.js
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
```

## State Management

Zustand store manages authentication state:

```javascript
const useAuthStore = create((set) => ({
  token: null,
  user: null,
  tenantId: null,
  role: null,
  setAuth: (token) => { /* ... */ },
  logout: () => { /* ... */ },
}));
```

## UI Components

Built with shadcn/ui components:
- Button
- Input
- Card
- Table
- Alert

All components are customizable and follow Tailwind CSS design system.

## Charts and Analytics

Using Recharts for data visualization:
- Line charts for sales trends
- Bar charts for revenue
- Responsive and interactive

## Security Features

- JWT token validation
- Automatic token refresh handling
- Role-based UI element hiding
- Protected routes
- Tenant isolation via JWT

## Development Tips

- Use `@` imports for cleaner paths (configure in vite.config.js if needed)
- Follow component naming conventions
- Keep services separate from components
- Use Zustand for global state, useState for local state
- Leverage Tailwind utility classes

## Troubleshooting

### CORS Issues
Ensure backend allows requests from `http://localhost:3000`

### Token Expiration
Implement token refresh logic in api.js interceptor

### Role Mismatch
Check JWT token structure matches expected format

## License

MIT
