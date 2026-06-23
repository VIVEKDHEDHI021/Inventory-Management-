# Shah Distributors ERP System

A robust, enterprise-grade, cloud-based ERP solution built for FMCG wholesale distributors. Designed with clean architecture, dynamic UI aesthetics, and real-time inventory management.

---

## 🛠️ Technology Stack

### Backend
- **Framework**: Laravel 12 (PHP 8.4)
- **Database**: MySQL 8
- **Authentication**: Laravel Sanctum
- **Queue/Cache**: Database-driven queues and cache stores
- **Key Packages**:
  - `spatie/laravel-permission` (RBAC)
  - `spatie/laravel-activitylog` (Audit trails)
  - `spatie/laravel-backup` (Automated cloud backups)
  - `maatwebsite/excel` (Import/Export spreadsheets)
  - `barryvdh/laravel-dompdf` (Invoice PDF generation)
  - `intervention/image` (Product photo optimization)

### Frontend
- **Framework**: React 19 + TypeScript + Vite
- **Styling**: Tailwind CSS v4 + Custom premium themes
- **UI Components**: shadcn/ui + Lucide icons
- **State Management & Routing**:
  - React Router
  - TanStack Query (React Query)
  - React Hook Form + Zod (Strict validation schemas)
  - Recharts (Interactive visualization charts)
  - Axios (Structured API communication)

---

## 📂 Project Structure

```text
ERP-System/
│
├── backend/               # Laravel REST API Application
│   ├── app/               # Core Laravel Logic
│   ├── config/            # System Configuration
│   ├── database/          # Migrations & Seeders
│   └── routes/api.php     # REST API routing endpoints
│
├── frontend/              # React 19 + TypeScript + Vite client
│   ├── src/
│   │   ├── components/    # Reusable layout and UI elements
│   │   ├── pages/         # Page level components (Dashboard, POS, etc.)
│   │   ├── hooks/         # Custom React hooks (auth, endpoints)
│   │   ├── services/      # Axios API request clients
│   │   └── lib/           # Path utilities and configuration
│   └── vite.config.ts     # Vite configurations with path alias mapping
│
├── docs/                  # Project specifications, user stories, and architectures
├── database-design/       # DB layouts, schemas, and ERD diagrams
├── api-collection/        # API collection (Postman/Insomnia exports)
└── README.md              # Root execution instructions
```

---

## 🚀 Getting Started

### 1. Database Configuration
Ensure a MySQL server is running locally (e.g., XAMPP, Laragon, or standalone) on port `3306`.
Create a database named `inventory`.

### 2. Running the Backend
```bash
cd backend
# Install dependencies
composer install
# Run migrations and seed default administrative data
php artisan migrate --seed
# Start the API development server
php artisan serve
```
The backend API server will run at: `http://127.0.0.1:8000`

### 3. Running the Frontend
```bash
cd frontend
# Install packages
npm install
# Start local development server with hot-reload
npm run dev
```
The React frontend client will run at: `http://localhost:5173`

---

## 🔒 Security & CORS
Cross-Origin Resource Sharing is configured to map credentials. If your frontend port shifts, configure `FRONTEND_URL` in `backend/.env`.
