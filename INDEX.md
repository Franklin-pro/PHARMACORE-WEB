# 📚 PharmaSaaS Frontend - Documentation Index

Welcome to the PharmaSaaS Multi-Tenant Pharmacy Management System Frontend!

---

## 🚀 Quick Links

| Document | Description | When to Read |
|----------|-------------|--------------|
| [QUICKSTART.md](./QUICKSTART.md) | Get started in 3 steps | **Start here!** |
| [INSTALLATION.md](./INSTALLATION.md) | Detailed setup & testing | Setting up for first time |
| [README.md](./README.md) | Complete documentation | Understanding the system |
| [ARCHITECTURE.md](./ARCHITECTURE.md) | System architecture | Technical deep dive |
| [DIAGRAMS.md](./DIAGRAMS.md) | Visual diagrams | Visual learners |
| [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md) | Project overview | Quick reference |

---

## 📖 Documentation Guide

### 🎯 For First-Time Users

**Read in this order:**

1. **[QUICKSTART.md](./QUICKSTART.md)** (5 min)
   - 3-step setup
   - Default credentials
   - Features by role

2. **[INSTALLATION.md](./INSTALLATION.md)** (15 min)
   - Detailed installation
   - Testing guide
   - Troubleshooting

3. **[README.md](./README.md)** (20 min)
   - Full documentation
   - Project structure
   - API integration

---

### 🏗️ For Developers

**Read in this order:**

1. **[ARCHITECTURE.md](./ARCHITECTURE.md)** (15 min)
   - System architecture
   - Data flow
   - Security layers

2. **[DIAGRAMS.md](./DIAGRAMS.md)** (10 min)
   - Visual diagrams
   - Component hierarchy
   - Authentication flow

3. **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** (10 min)
   - Complete feature list
   - Component statistics
   - API endpoints

---

### 🎨 For Designers

**Focus on:**

1. **[README.md](./README.md)** - UI Components section
2. **[DIAGRAMS.md](./DIAGRAMS.md)** - UI Component Structure
3. **src/components/ui/** - Component implementations

---

### 🧪 For Testers

**Focus on:**

1. **[INSTALLATION.md](./INSTALLATION.md)** - Testing section
2. **[QUICKSTART.md](./QUICKSTART.md)** - Features by role
3. **[PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)** - Test scenarios

---

## 📁 Project Structure

```
frontend/
│
├── 📄 Documentation Files
│   ├── README.md              ⭐ Complete documentation
│   ├── QUICKSTART.md          ⭐ Quick start guide
│   ├── INSTALLATION.md        ⭐ Setup & testing
│   ├── ARCHITECTURE.md        ⭐ System architecture
│   ├── DIAGRAMS.md            ⭐ Visual diagrams
│   ├── PROJECT_SUMMARY.md     ⭐ Project overview
│   └── INDEX.md               ⭐ This file
│
├── ⚙️ Configuration Files
│   ├── package.json           Dependencies
│   ├── vite.config.js         Vite config
│   ├── tailwind.config.js     Tailwind config
│   ├── postcss.config.js      PostCSS config
│   ├── .env.example           Environment template
│   └── .gitignore             Git ignore rules
│
├── 🛠️ Setup Files
│   └── setup.bat              Windows setup script
│
├── 🌐 HTML
│   └── index.html             Main HTML file
│
└── 📦 Source Code
    └── src/
        ├── main.jsx           Entry point
        ├── App.jsx            Routing
        ├── index.css          Global styles
        │
        ├── pages/             Page components
        ├── components/        Reusable components
        ├── services/          API services
        ├── store/             State management
        ├── hooks/             Custom hooks
        └── utils/             Utility functions
```

---

## 🎯 Common Tasks

### Task: Install and Run

```bash
# Quick setup
cd frontend
npm install
copy .env.example .env
npm run dev
```

📖 **Full guide**: [QUICKSTART.md](./QUICKSTART.md)

---

### Task: Understand Architecture

1. Read [ARCHITECTURE.md](./ARCHITECTURE.md)
2. Review [DIAGRAMS.md](./DIAGRAMS.md)
3. Explore `src/` folder structure

---

### Task: Add New Feature

1. Understand current architecture: [ARCHITECTURE.md](./ARCHITECTURE.md)
2. Check component structure: [README.md](./README.md)
3. Follow existing patterns in `src/`

---

### Task: Fix Bug

1. Check troubleshooting: [INSTALLATION.md](./INSTALLATION.md)
2. Review error handling: [README.md](./README.md)
3. Check console and network tabs

---

### Task: Deploy to Production

```bash
npm run build
```

📖 **Full guide**: [INSTALLATION.md](./INSTALLATION.md) - Production Build section

---

## 🔑 Key Concepts

### Multi-Tenant Architecture
- Single frontend for all pharmacies
- tenant_id from JWT token only
- Complete data isolation

📖 **Learn more**: [ARCHITECTURE.md](./ARCHITECTURE.md) - Tenant Isolation

---

### Role-Based Access Control
- 4 roles: OWNER, ACCOUNTANT, CASHIER, STORE_KEEPER
- Role-specific dashboards
- Protected routes

📖 **Learn more**: [ARCHITECTURE.md](./ARCHITECTURE.md) - RBAC section

---

### JWT Authentication
- Token-based authentication
- Automatic token attachment
- Secure token handling

📖 **Learn more**: [DIAGRAMS.md](./DIAGRAMS.md) - Authentication Flow

---

## 🛠️ Technology Stack

| Technology | Purpose | Documentation |
|------------|---------|---------------|
| React 18 | UI Library | [react.dev](https://react.dev) |
| Vite | Build Tool | [vitejs.dev](https://vitejs.dev) |
| Tailwind CSS | Styling | [tailwindcss.com](https://tailwindcss.com) |
| shadcn/ui | Components | [ui.shadcn.com](https://ui.shadcn.com) |
| Zustand | State | [github.com/pmndrs/zustand](https://github.com/pmndrs/zustand) |
| Axios | HTTP Client | [axios-http.com](https://axios-http.com) |
| React Router | Routing | [reactrouter.com](https://reactrouter.com) |
| Recharts | Charts | [recharts.org](https://recharts.org) |

---

## 📊 Features by Role

### 👑 OWNER
- Complete system overview
- User management
- All reports and analytics
- Full inventory control

📖 **Details**: [QUICKSTART.md](./QUICKSTART.md) - Features by Role

---

### 💰 ACCOUNTANT
- Revenue reports
- Financial analytics
- Sales history

📖 **Details**: [QUICKSTART.md](./QUICKSTART.md) - Features by Role

---

### 🛒 CASHIER
- Process sales
- View inventory
- Sales history

📖 **Details**: [QUICKSTART.md](./QUICKSTART.md) - Features by Role

---

### 📦 STORE_KEEPER
- Manage inventory
- Add/Edit medicines
- Stock alerts
- Expiry monitoring

📖 **Details**: [QUICKSTART.md](./QUICKSTART.md) - Features by Role

---

## 🐛 Troubleshooting

### Common Issues

| Issue | Solution | Documentation |
|-------|----------|---------------|
| Cannot connect to API | Check backend running | [INSTALLATION.md](./INSTALLATION.md) |
| Token expired | Login again | [INSTALLATION.md](./INSTALLATION.md) |
| Role mismatch | Check JWT payload | [INSTALLATION.md](./INSTALLATION.md) |
| Blank page | Check console errors | [INSTALLATION.md](./INSTALLATION.md) |
| Styles not loading | Restart dev server | [INSTALLATION.md](./INSTALLATION.md) |

📖 **Full guide**: [INSTALLATION.md](./INSTALLATION.md) - Troubleshooting section

---

## 📞 Getting Help

### Step 1: Check Documentation
- Start with [QUICKSTART.md](./QUICKSTART.md)
- Check [INSTALLATION.md](./INSTALLATION.md) for setup issues
- Review [README.md](./README.md) for detailed info

### Step 2: Check Code
- Review similar components in `src/`
- Check service layer in `src/services/`
- Review state management in `src/store/`

### Step 3: Debug
- Check browser console (F12)
- Check network tab for API calls
- Verify JWT token in localStorage

---

## ✅ Checklists

### Setup Checklist
- [ ] Node.js installed (v18+)
- [ ] npm installed (v9+)
- [ ] Backend running on port 8080
- [ ] Dependencies installed (`npm install`)
- [ ] .env file created
- [ ] Dev server running (`npm run dev`)

📖 **Full checklist**: [INSTALLATION.md](./INSTALLATION.md)

---

### Testing Checklist
- [ ] Can register new account
- [ ] Can login successfully
- [ ] Owner dashboard loads
- [ ] Cashier dashboard loads
- [ ] Accountant dashboard loads
- [ ] Store keeper dashboard loads
- [ ] Route protection works
- [ ] JWT token stored correctly
- [ ] API calls succeed
- [ ] Logout works

📖 **Full checklist**: [INSTALLATION.md](./INSTALLATION.md)

---

## 🎓 Learning Path

### Beginner
1. Install and run the app
2. Explore each dashboard
3. Understand basic flow

**Start with**: [QUICKSTART.md](./QUICKSTART.md)

---

### Intermediate
1. Understand component structure
2. Learn state management
3. Explore API integration

**Start with**: [README.md](./README.md)

---

### Advanced
1. Study architecture
2. Understand security layers
3. Review data flow

**Start with**: [ARCHITECTURE.md](./ARCHITECTURE.md)

---

## 📈 Project Statistics

- **Total Files**: 40+
- **React Components**: 20+
- **Service Files**: 4
- **Pages**: 6
- **UI Components**: 5
- **Documentation Files**: 7

📖 **Full stats**: [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)

---

## 🚀 Next Steps

### For New Users
1. ✅ Read [QUICKSTART.md](./QUICKSTART.md)
2. ✅ Follow [INSTALLATION.md](./INSTALLATION.md)
3. ✅ Explore the app
4. ✅ Read [README.md](./README.md)

### For Developers
1. ✅ Read [ARCHITECTURE.md](./ARCHITECTURE.md)
2. ✅ Review [DIAGRAMS.md](./DIAGRAMS.md)
3. ✅ Explore source code
4. ✅ Start building features

### For Testers
1. ✅ Read [INSTALLATION.md](./INSTALLATION.md)
2. ✅ Follow test scenarios
3. ✅ Report issues
4. ✅ Verify fixes

---

## 📝 Document Summaries

### [QUICKSTART.md](./QUICKSTART.md)
**Length**: Short (5 min read)  
**Purpose**: Get started quickly  
**Contains**: 3-step setup, credentials, features

---

### [INSTALLATION.md](./INSTALLATION.md)
**Length**: Medium (15 min read)  
**Purpose**: Detailed setup and testing  
**Contains**: Installation, testing, troubleshooting

---

### [README.md](./README.md)
**Length**: Long (20 min read)  
**Purpose**: Complete documentation  
**Contains**: Everything about the project

---

### [ARCHITECTURE.md](./ARCHITECTURE.md)
**Length**: Medium (15 min read)  
**Purpose**: Technical architecture  
**Contains**: System design, data flow, security

---

### [DIAGRAMS.md](./DIAGRAMS.md)
**Length**: Short (10 min read)  
**Purpose**: Visual understanding  
**Contains**: Diagrams, flows, hierarchies

---

### [PROJECT_SUMMARY.md](./PROJECT_SUMMARY.md)
**Length**: Medium (10 min read)  
**Purpose**: Project overview  
**Contains**: Features, stats, checklist

---

## 🎉 You're Ready!

Choose your path:

- **Quick Start** → [QUICKSTART.md](./QUICKSTART.md)
- **Full Setup** → [INSTALLATION.md](./INSTALLATION.md)
- **Learn More** → [README.md](./README.md)
- **Architecture** → [ARCHITECTURE.md](./ARCHITECTURE.md)
- **Visual Guide** → [DIAGRAMS.md](./DIAGRAMS.md)

---

**Built with ❤️ for Multi-Tenant Pharmacy Management**

*Last Updated: 2024*
