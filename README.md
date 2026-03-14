# 📦 Product Inventory Management System

A full-stack product inventory management system built with **Spring Boot**, **PostgreSQL**, and **React.js**, containerized with **Docker**.

---

## 🏗️ Tech Stack

| Layer | Technology |
|-------|------------|
| Backend | Spring Boot 3.2, Spring Security, Spring Data JPA |
| Auth | JWT (jjwt 0.12.3) + BCrypt password hashing |
| Database | PostgreSQL 16 |
| API Docs | SpringDoc OpenAPI (Swagger UI) |
| Frontend | React 18 + Vite |
| Styling | Tailwind CSS |
| Forms | React Hook Form + Zod validation |
| HTTP | Axios with interceptors |
| Deployment | Docker + Docker Compose |

---

## 🚀 Getting Started

### Prerequisites
- [Docker](https://www.docker.com/) & Docker Compose installed

### Run the entire stack

```bash
git clone <your-repo-url>
cd inventory-app
docker-compose up --build
```

| Service | URL |
|---------|-----|
| Frontend | http://localhost |
| Backend API | http://localhost:8080 |
| Swagger UI | http://localhost:8080/swagger-ui.html |

### Default Admin Credentials (auto-seeded)

```
Email:    admin@inventory.com
Password: admin123
```

---

## 🔐 Authentication & Roles

| Role | Permissions |
|------|-------------|
| **USER** | Register, Login, View all products |
| **ADMIN** | All USER permissions + Create, Update, Delete products |

### JWT Flow
1. Register or Login → receive JWT token
2. Include token in all requests: `Authorization: Bearer <token>`
3. Token expires after 24 hours

---

## 📡 API Endpoints

### Auth — `/api/v1/auth`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/register` | Public | Register new user |
| POST | `/login` | Public | Login, receive JWT |

### Products — `/api/v1/products`

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/` | USER, ADMIN | List products (paginated, searchable) |
| GET | `/{id}` | USER, ADMIN | Get product by ID |
| POST | `/` | ADMIN only | Create product |
| PUT | `/{id}` | ADMIN only | Update product |
| DELETE | `/{id}` | ADMIN only | Delete product |

### Query Parameters (GET /products)

| Param | Type | Description |
|-------|------|-------------|
| `keyword` | string | Search across name, description, category |
| `category` | string | Filter by category |
| `page` | int | Page number (default: 0) |
| `size` | int | Page size (default: 10) |
| `sortBy` | string | Field to sort by (default: createdAt) |
| `sortDir` | string | `asc` or `desc` (default: desc) |

---

## 🗄️ Database Schema

```sql
-- Users table
CREATE TABLE users (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(50)  NOT NULL,
    email       VARCHAR(255) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,
    role        VARCHAR(10)  NOT NULL DEFAULT 'USER',
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);

-- Products table
CREATE TABLE products (
    id          BIGSERIAL PRIMARY KEY,
    name        VARCHAR(100)   NOT NULL,
    description TEXT,
    price       NUMERIC(10, 2) NOT NULL,
    quantity    INTEGER        NOT NULL,
    category    VARCHAR(100)   NOT NULL,
    image_url   VARCHAR(500),
    created_by  BIGINT         REFERENCES users(id),
    created_at  TIMESTAMP,
    updated_at  TIMESTAMP
);
```

---

## 🖥️ Frontend Pages

| Route | Access | Description |
|-------|--------|-------------|
| `/login` | Guest | Login page |
| `/register` | Guest | Registration page |
| `/dashboard` | Authenticated | Product grid with search & filter |
| `/admin` | Admin only | Admin panel with table view + stats |

---

## 🔒 Security Practices

- Passwords hashed using **BCrypt**
- JWT stored in **localStorage**, attached via Axios interceptors
- **401** responses auto-redirect to login
- Input validation on both frontend (Zod) and backend (Jakarta Bean Validation)
- **CORS** configured to allow only known origins
- Role-based method-level security with `@PreAuthorize`
- SQL injection prevented via **JPA/Hibernate parameterized queries**
- Global exception handler returns safe, consistent error responses

---

## 📈 Scalability Notes

### Current Architecture
The system is built as a **modular monolith** with clear separation of concerns (Controller → Service → Repository), making it straightforward to extract microservices when needed.

### Horizontal Scaling
- The Spring Boot backend is **stateless** (JWT-based auth) — multiple instances can be run behind a load balancer (e.g., Nginx, AWS ALB) without session sharing issues.
- PostgreSQL can be scaled vertically or with **read replicas** for read-heavy workloads.

### Caching
- **Redis** can be added as a caching layer for frequently accessed product listings using Spring Cache (`@Cacheable`), reducing DB load significantly.

### Microservices Path
When the system grows, natural service splits are:
- `auth-service` — user registration, login, token validation
- `product-service` — product CRUD and inventory management
- `notification-service` — low stock alerts, audit logs

### Message Queue
For async operations (e.g., stock alerts, audit logging), **RabbitMQ** or **Apache Kafka** can be introduced between services.

### Container Orchestration
Docker Compose is used for local development. For production, this maps directly to **Kubernetes** (k8s) deployments with Helm charts.

---

## 📁 Project Structure

```
inventory-app/
├── backend/
│   ├── src/main/java/com/inventory/app/
│   │   ├── config/          # SecurityConfig, OpenApiConfig, DataSeeder
│   │   ├── controller/      # AuthController, ProductController
│   │   ├── dto/             # Request & Response DTOs
│   │   ├── entity/          # User, Product JPA entities
│   │   ├── exception/       # GlobalExceptionHandler
│   │   ├── repository/      # Spring Data JPA repositories
│   │   ├── security/        # JwtService, JwtAuthenticationFilter
│   │   └── service/         # AuthService, ProductService
│   ├── Dockerfile
│   └── pom.xml
├── frontend/
│   ├── src/
│   │   ├── api/             # axios.js, auth.js, products.js
│   │   ├── components/      # UI, layout, auth, product components
│   │   ├── context/         # AuthContext
│   │   ├── pages/           # Login, Register, Dashboard, Admin
│   │   └── App.jsx
│   ├── Dockerfile
│   ├── nginx.conf
│   └── vite.config.js
├── docker-compose.yml
└── README.md
```

---

## 🛠️ Local Development (without Docker)

### Backend
```bash
cd backend
# Set up PostgreSQL locally and update application.properties
mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
# Runs at http://localhost:5173
```
