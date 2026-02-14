# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies

```bash
cd frontend
npm install
```

### Step 2: Configure Environment

```bash
# Copy the example env file
copy .env.example .env

# Edit .env and set your API URL (default is http://localhost:8080/api)
```

### Step 3: Run the App

```bash
npm run dev
```

Visit `http://localhost:3000` 🎉

---

## 📋 Default Test Credentials

After backend setup, you can test with:

**Owner Account:**
- Email: owner@pharmacy.com
- Password: password123

**Cashier Account:**
- Email: cashier@pharmacy.com
- Password: password123

**Accountant Account:**
- Email: accountant@pharmacy.com
- Password: password123

**Store Keeper Account:**
- Email: keeper@pharmacy.com
- Password: password123

---

## 🎯 Features by Role

### 👑 OWNER
- Complete system overview
- Manage all users
- View all reports
- Full inventory control
- Sales analytics with charts

### 💰 ACCOUNTANT
- Revenue reports
- Financial analytics
- Sales history
- Revenue charts

### 🛒 CASHIER
- Process sales
- View available inventory
- Sales history
- Quick sale form

### 📦 STORE_KEEPER
- Manage inventory
- Add/Edit medicines
- Stock alerts
- Expiry date monitoring

---

## 🔐 Security Features

✅ JWT-based authentication  
✅ Automatic token attachment to API calls  
✅ Role-based route protection  
✅ Tenant isolation via JWT  
✅ Automatic logout on token expiration  

---

## 🛠️ Tech Stack

- **React 18** - UI library
- **Vite** - Build tool
- **Tailwind CSS** - Styling
- **shadcn/ui** - UI components
- **Zustand** - State management
- **Axios** - HTTP client
- **React Router** - Routing
- **Recharts** - Charts
- **Lucide React** - Icons

---

## 📁 Key Files

| File | Purpose |
|------|---------|
| `src/App.jsx` | Main routing configuration |
| `src/store/auth.store.js` | Authentication state management |
| `src/services/api.js` | Axios configuration with JWT interceptor |
| `src/components/layout/PrivateRoute.jsx` | Route protection |
| `src/utils/decodeJwt.js` | JWT token utilities |

---

## 🐛 Troubleshooting

### Issue: "Cannot connect to API"
**Solution:** Ensure backend is running on `http://localhost:8080`

### Issue: "Token expired"
**Solution:** Login again. Implement token refresh in `api.js` if needed

### Issue: "Role mismatch"
**Solution:** Check JWT token contains correct `role` field

### Issue: "CORS error"
**Solution:** Configure backend to allow `http://localhost:3000`

---

## 📚 Learn More

- [Full Documentation](./README.md)
- [React Documentation](https://react.dev)
- [Tailwind CSS](https://tailwindcss.com)
- [shadcn/ui](https://ui.shadcn.com)

---

## 🤝 Need Help?

Check the main [README.md](./README.md) for detailed documentation.
