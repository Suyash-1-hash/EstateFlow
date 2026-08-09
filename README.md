# EstateFlow — Real Estate Management System

A full-stack real estate management platform with role-based dashboards for **Admins, Agents, Owners, and Buyers** — built with React (Vite) on the frontend, Spring Boot (JDBC) on the backend, and MySQL as the database. Includes a built-in SQL admin console for direct database access.

## Features

- **Role-based authentication** — Admin, Agent, Owner, and Buyer roles with protected routes on the frontend and role-scoped endpoints on the backend.
- **Property listings** — Owners add properties (address, city, year built, bedrooms, size) for **sale** or **rent**, handled via MySQL stored procedures (`add_property`).
- **Buy / Rent requests** — Buyers raise requests on listed properties; agents/admins can approve or reject them (`buy_property`, `rent_property`, `end_rent`).
- **Agent dashboard** — Agents track assigned properties, pending requests, and ratings.
- **Admin dashboard** — Platform-wide stats and user/property oversight.
- **Database Admin console** — A full SQL editor (query shortcuts, results table, CSV export) built into the app for admins, running queries through `POST /api/dbadmin/query` against the same database connection — no separate tool needed.
- **Dangerous query protection** — `DROP`, `TRUNCATE`, `ALTER`, `RENAME`, and `CREATE` statements are blocked by default in the DB Admin console (configurable).

## Tech Stack

| Layer     | Technology |
|-----------|------------|
| Frontend  | React 18, Vite 5, React Router 6, Axios |
| Backend   | Spring Boot 3.3.5 (Web, JDBC, Validation), Java 17 |
| Database  | MySQL 8+ (schema + stored procedures) |
| Build Tools | Maven (backend), npm (frontend) |

## Project Structure

```
Real Estate Final/
├── backend/                     # Spring Boot + JDBC app
│   └── src/main/java/com/realestate/
│       ├── controller/          # REST controllers (Auth, Property, Buyer, Request, Admin)
│       ├── service/             # Business logic
│       ├── repository/          # JDBC data access
│       ├── model/                # Data models (views/DTOs from DB)
│       ├── dto/                  # Request/response payloads
│       ├── dbadmin/              # Built-in SQL admin console backend
│       └── config/               # CORS, exception handling
├── frontend/                    # React + Vite app
│   └── src/
│       ├── pages/                # Login, Register, Admin/Agent/Owner/Buyer dashboards
│       ├── components/           # Shared UI (cards, protected routes)
│       ├── context/               # Auth context
│       ├── layouts/               # Dashboard layout
│       └── services/              # Axios API client
└── database/
    └── real_estate_full_setup.sql  # Full schema + stored procedures + sample data
```



## Admin UI
![alt text](<Screenshot 2026-08-09 235458.png>)

## Admin Dashboard
![alt text](<Screenshot 2026-08-09 235600.png>)

## Owner UI
![alt text](<Screenshot 2026-08-09 235955.png>)

## Buyer UI
![alt text](<Screenshot 2026-08-10 000111.png>)

## Agent UI
![alt text](<Screenshot 2026-08-10 000217.png>)


## ER Diagram of Project
![alt text](<Screenshot 2026-08-10 000912.png>)

## Relationships used in Project
![alt text](<Screenshot 2026-08-10 001007.png>)



## Getting Started

### Prerequisites
- Java JDK 17+
- Maven 3.9+
- Node.js 18+ and npm 9+
- MySQL 8+

### 1. Database Setup
1. Open MySQL Workbench (or any MySQL client).
2. Run `database/real_estate_full_setup.sql`.
3. This creates the `DBMS_Project` database along with tables, stored procedures, and sample data.

**Default sample admin login:**
- Email: `admin@estateflow.com`
- Password: `admin123`

### 2. Backend Setup
```bash
cd backend
```
Update `src/main/resources/application.properties` if needed:
- `spring.datasource.url` (defaults to `jdbc:mysql://localhost:3306/DBMS_Project`)
- `spring.datasource.username`
- `spring.datasource.password`

Run the backend:
```bash
mvn spring-boot:run
```
Backend runs at `http://localhost:8000/api`.

### 3. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5173`.

### 4. Database Admin Console
Log in as an admin, then either:
- Click **"Open Database Admin"** on the Admin Dashboard, or
- Use the **"Database Admin"** item in the sidebar.

This opens a full SQL console (editor, quick-query shortcuts, results table, CSV export) styled to match the rest of the platform, running against the same backend and database.

To allow `DROP` / `TRUNCATE` / `ALTER` / `RENAME` / `CREATE` statements, set in `application.properties`:
```properties
dbadmin.block-dangerous-queries=false
```
