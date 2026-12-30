# Sales Savvy — SMB E-Commerce Platform

Sales Savvy is a full-stack, dockerized e-commerce solution designed for small and medium businesses (SMBs). It provides a dedicated **Customer Storefront**, a restricted **Admin Control Panel**, **JWT authentication**, **AES-256-GCM payment metadata encryption**, and integrated **Stripe, Razorpay, and PayPal** checkout flows.

---

## Key Features

### Separate Login Systems & Security
- **Dedicated Admin Login (`/admin/login`)**: Restricted strictly to `ADMIN` accounts; customer logins are rejected (`403 Forbidden`).
- **Dedicated Customer Login (`/login`) & Registration (`/register`)**: Restricted to `CUSTOMER` accounts; admin accounts are directed to the admin portal.
- **Stateless JWT Authentication** + **BCrypt password hashing** + **AES-256-GCM encryption** for sensitive payment payloads at rest.
- **HTTPS / TLS Ready**: Nginx configuration includes a ready-to-enable TLS 1.2/1.3 server block.

### Admin Panel (`/admin`)
- **Sales Reports & Analytics**: Gross/paid revenue, order status breakdown, gateway revenue breakdown (Stripe, Razorpay, PayPal), daily revenue chart, top-selling products, low-stock alerts, and **CSV report export**.
- **User Management**: Add, edit, activate/deactivate, and delete user accounts with role filtering.
- **Product & Category Management**: Full CRUD for products and categories, tag management, multi-image URLs, and local image file uploads (`/api/admin/uploads/image`).
- **Order Management**: Search/filter orders and update statuses (`PENDING` -> `APPROVED` -> `SHIPPED` -> `DELIVERED` or `CANCELLED`, with automatic stock restoration on cancellation).
- **Payment Management**: View gateway transaction IDs, masked payment accounts, and update payment statuses (`PENDING`, `COMPLETED`, `FAILED`, `REFUNDED`).

### Customer Storefront (`/`)
- **Catalog & Search**: Browse products, filter by category or tags, search by name/SKU/description, and sort by price or name.
- **Product Details**: Image gallery, SKU, stock availability, tags, and quantity selector.
- **Shopping Cart**: Persistent database-backed cart with quantity updates and item removal.
- **Checkout & Shipping**: Choose Standard, Express, or Next-Day shipping and pay securely via **Stripe**, **Razorpay**, or **PayPal**.
- **Order Tracking & Account**: Live 4-step order progress timeline, transaction receipts, profile updates, and password changes.

---

## Technology Stack

| Layer | Technology |
| --- | --- |
| Frontend | React 18, Vite, React Router 6, Axios, Bootstrap 5, Bootstrap Icons |
| Backend | Spring Boot 3.4 (Java 21), Spring Web, Spring Data JPA, Spring Security, JJWT |
| Database | MySQL 8.4 (Docker / Production), H2 (Dev / Integration Tests) |
| Payments | Pluggable gateway clients for Stripe, Razorpay, and PayPal |
| DevOps | Docker, Multi-stage Dockerfiles, Docker Compose, Nginx |

---

## Default Demo Credentials

On first startup, `DataSeeder` automatically populates sample categories, products, orders, and two demo accounts:

| Role | Portal URL | Email | Password |
| --- | --- | --- | --- |
| **Admin** | `/admin/login` | `admin@salessavvy.com` | `Admin@123` |
| **Customer** | `/login` | `customer@salessavvy.com` | `Customer@123` |

---

## Running with Docker Compose (Recommended)

1. Copy `.env.example` to `.env` and adjust secrets or gateway keys as needed:
   ```bash
   cp .env.example .env
   ```
2. Build and start MySQL, Spring Boot API, and React/Nginx frontend:
   ```bash
   docker compose up --build -d
   ```
3. Open the application:
   - **Customer Storefront**: `http://localhost`
   - **Admin Portal**: `http://localhost/admin/login`
   - **Backend Health Check**: `http://localhost:8080/api/health`

---

## Running Locally for Development

### 1. Backend (Spring Boot)
For quick local development without installing MySQL, use the `dev` profile (H2 file database):
```bash
cd backend
mvn spring-boot:run -Dspring-boot.run.profiles=dev
```
To run against MySQL locally, ensure MySQL is running and configure `DB_HOST`, `DB_USER`, and `DB_PASSWORD`, then run:
```bash
mvn spring-boot:run
```

### 2. Frontend (React + Vite)
```bash
cd frontend
npm install
npm run dev
```
The Vite dev server runs on `http://localhost:5173` and proxies `/api` and `/uploads` to `http://localhost:8080`.

---

## Running Tests

### Backend Integration & Unit Tests
```bash
cd backend
mvn test
```

### Frontend Production Build Check
```bash
cd frontend
npm run build
```

---

## Publishing to GitHub Pages

This repository is pre-configured to deploy the React storefront to **GitHub Pages** (`https://svenkateshan34.github.io/SalesSavvy/`):

- **Option A — GitHub Actions (Recommended)**:
  1. Push your changes to the `main` branch:
     ```bash
     git add .
     git commit -m "Configure Sales Savvy for GitHub Pages"
     git push origin main
     ```
  2. In GitHub: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
  3. The workflow in [.github/workflows/deploy-pages.yml](.github/workflows/deploy-pages.yml) automatically builds `frontend/` and publishes it to GitHub Pages.
- **Option B — `/docs` Folder Deployment**:
  - A pre-built static Pages bundle is also generated in `docs/` via `npm run build:pages --prefix frontend`.
  - In GitHub: **Settings → Pages → Build and deployment → Branch: `main` / `/docs`**.
- *(Optional)* To connect the GitHub Pages frontend to a hosted Spring Boot backend instead of the built-in static demo store, set repository variable **`VITE_API_BASE_URL`** in **Settings → Secrets and variables → Actions → Variables** (for example `https://your-backend.onrender.com`).

---

## Project Structure

```text
SalesSavvy/
├── docker-compose.yml          # Multi-container orchestration (MySQL, Backend, Frontend)
├── .env.example                # Environment variable template
├── README.md                   # Project documentation
├── backend/
│   ├── Dockerfile              # Multi-stage Java 21 Spring Boot container
│   ├── pom.xml                 # Maven build & dependencies
│   └── src/
│       ├── main/java/com/salessavvy/
│       │   ├── config/         # Security, CORS, static uploads, DataSeeder
│       │   ├── controller/     # Auth, Catalog, Cart, Orders, Payments, Admin APIs
│       │   ├── dto/            # Request/response records
│       │   ├── entity/         # JPA entities (User, Product, Category, Cart, Order, Payment)
│       │   ├── exception/      # Global REST exception handler
│       │   ├── repository/     # Spring Data JPA repositories
│       │   ├── security/       # JWT service, filter, AES-256-GCM encryption
│       │   └── service/        # Business logic & Stripe/Razorpay/PayPal gateway clients
│       └── test/               # Integration & encryption tests
└── frontend/
    ├── Dockerfile              # Multi-stage Node + Nginx container
    ├── nginx.conf              # SPA routing, API reverse proxy, HTTPS template
    ├── package.json
    └── src/
        ├── api/                # Axios client with JWT interceptor
        ├── components/         # Navbar, Footer, AdminLayout, ProtectedRoute
        ├── context/            # AuthContext & cart badge state
        ├── pages/              # Customer & Admin pages
        └── styles/             # Custom CSS theme layered on Bootstrap 5
```

---

## REST API Overview

| Group | Endpoints | Auth |
| --- | --- | --- |
| Auth | `POST /api/auth/customer/login`, `POST /api/auth/customer/register`, `POST /api/auth/admin/login` | Public |
| Catalog | `GET /api/catalog/products`, `GET /api/catalog/products/{id}`, `GET /api/catalog/categories`, `GET /api/catalog/tags`, `GET /api/catalog/shipping-methods` | Public |
| Customer | `GET/PUT /api/customer/profile`, `PUT /api/customer/password` | Customer JWT |
| Cart | `GET/DELETE /api/cart`, `POST /api/cart/items`, `PUT/DELETE /api/cart/items/{itemId}` | Customer JWT |
| Orders | `POST/GET /api/orders`, `GET /api/orders/{orderId}` | Customer JWT |
| Payments | `GET /api/payments/gateways`, `POST /api/payments/charge` | Customer JWT |
| Admin Users | `GET/POST /api/admin/users`, `PUT/DELETE /api/admin/users/{id}`, `PATCH /api/admin/users/{id}/status` | Admin JWT |
| Admin Catalog | `GET/POST/PUT/DELETE /api/admin/products`, `GET/POST/PUT/DELETE /api/admin/categories`, `POST /api/admin/uploads/image` | Admin JWT |
| Admin Orders & Payments | `GET /api/admin/orders`, `PATCH /api/admin/orders/{id}/status`, `GET /api/admin/payments`, `PATCH /api/admin/payments/{id}/status` | Admin JWT |
| Admin Reports | `GET /api/admin/reports/sales`, `GET /api/admin/reports/orders.csv` | Admin JWT |
