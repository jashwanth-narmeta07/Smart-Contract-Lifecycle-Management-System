# ContractOS — Smart Contract Lifecycle Management System
## Full-stack MERN application

---

## Project structure

```
contractos-full/
├── backend/                         # Node.js + Express + MongoDB
│   ├── server.js
│   ├── package.json
│   ├── .env.example
│   ├── config/db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── contractController.js
│   │   └── userController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── uploadMiddleware.js
│   ├── models/
│   │   ├── User.js
│   │   └── Contract.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── contractRoutes.js
│   │   └── userRoutes.js
│   └── utils/
│       └── reminderJob.js
│
└── frontend/                        # React 18 + Vite + Tailwind CSS
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── tailwind.config.js
    ├── src/
    │   ├── App.jsx
    │   ├── index.jsx
    │   ├── context/AuthContext.jsx
    │   ├── services/api.js
    │   ├── utils/helpers.js
    │   ├── components/layout/Layout.jsx
    │   ├── components/shared/StatCard.jsx
    │   ├── components/shared/ContractTable.jsx
    │   └── pages/
    │       ├── LoginPage.jsx / RegisterPage.jsx
    │       ├── ContractDetail.jsx / ContractForm.jsx
    │       ├── admin/  (Dashboard, Contracts, Users, Permissions)
    │       ├── manager/ (Dashboard, Contracts, Approvals)
    │       └── employee/ (Dashboard, Contracts, Notifications)
```

---

## Roles

| Feature                       | Admin | Manager   | Employee  |
|-------------------------------|-------|-----------|-----------|
| View contracts                | All   | Dept only | Own only  |
| Create / edit contracts       | YES   | YES       | No        |
| Delete contracts              | YES   | No        | No        |
| Submit for review / approval  | YES   | YES       | No        |
| Approve / reject contracts    | YES   | YES       | No        |
| Manage users                  | YES   | View only | No        |
| Change roles                  | YES   | No        | No        |

---

## Quick start

### Backend
```bash
cd backend
npm install
cp .env.example .env   # fill in MONGO_URI, JWT_SECRET, SMTP
npm run dev            # http://localhost:5000/api
```

### Frontend
```bash
cd frontend
npm install
cp .env.example .env
npm run dev            # http://localhost:3000
```

### Seed demo users
```
POST /api/auth/register
{ "name":"Admin","email":"admin@demo.com","password":"demo123","role":"admin" }
{ "name":"Manager","email":"manager@demo.com","password":"demo123","role":"manager","department":"Legal" }
{ "name":"Employee","email":"employee@demo.com","password":"demo123","role":"employee","department":"Legal" }
```

## Tech stack
MongoDB · Express.js · React 18 · Vite · Node.js · Tailwind CSS · JWT · Multer · node-cron · Nodemailer
