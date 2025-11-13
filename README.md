# 🛍️ E-Commerce Full-Stack Platform

This repository contains a full-stack e-commerce application, providing a functional online shop interface (frontend) and a powerful API for product, user, and order management (backend). The application is built with a focus on modern web development practices.

## ✨ Features

* **Product Management (Admin)**: Admins can view, add, edit, and delete products, managing inventory directly from the interface.
* **User Authentication**: Secure Login for both regular users and administrators using **JWT** for sessions and **Bcrypt.js** for password hashing.
* **Shopping Cart**: Client-side cart management with quantity updates, item removal, and total price calculation.
* **Order Placement**: Authenticated users can place orders, which results in inventory deduction at the API level.
* **Profile & Orders**: Users can view and update their profile information and see their past order history.
* **Currency Conversion**: Real-time currency exchange rates (EUR, RON) are fetched and displayed in the cart.

## 🛠️ Technology Stack

### 🌐 Client (Frontend)
| Component | Technology | Description |
| :--- | :--- | :--- |
| **Language** | **TypeScript** | Used for type safety and scalability. |
| **Framework** | **React** | Core library for building the user interface. |
| **Build Tool** | **Vite** | Used for a fast and efficient development environment. |
| **Routing** | **React Router DOM** | Manages navigation within the single-page application. |
| **Styling** | **Tailwind CSS** | Utility-first framework for rapid UI development. |

### 💻 Server (Backend/API)
| Component | Technology | Description |
| :--- | :--- | :--- |
| **Language** | **TypeScript** | The server logic is written in TypeScript. |
| **Framework** | **Express.js** | Provides the core API routes and middleware. |
| **Database** | **PostgreSQL** | Relational database used for persistence. |
| **ORM** | **Prisma** | Used as an ORM for interacting with the database and managing migrations. |

## 📦 Tools & Infrastructure

* **Docker**: Used for containerizing the PostgreSQL database to ensure a consistent environment.
* **Postman**: An API platform used for testing the backend routes (login, product CRUD, orders).
* **Prisma Studio**: Automatically run when the server is started, providing a visual way to view and manage data in PostgreSQL (`http://localhost:3001/`).

***

## 🚀 Getting Started

Follow these steps to get the project running in your local environment.

### 1. Prerequisites

You must have **Node.js** (including npm), **Git**, and **Docker** installed.

### 2. Database Setup (Using Docker)

Before running the server, you need to start the PostgreSQL database container.

Based on your configuration (`server/.env`), the database connection details are:
* **Host**: `localhost`
* **Port**: `5432`
* **User**: `postgres`
* **Password**: `andrei`
* **DB Name**: `shophub_andrei`

If you prefer using the command line to start the container, you can use:

```bash
docker run --name shophub-db -e POSTGRES_USER=postgres -e POSTGRES_PASSWORD=andrei -e POSTGRES_DB=shophub_andrei -p 5432:5432 -d postgres:latest
```

If you are using the Docker Desktop app, ensure a container is running with the exposed port 5432 and the correct environment variables set.

### 3. Start the Server

Navigate to the server directory and run the development script:

```bash
# Navigate to the server folder
cd server
```

# Install dependencies (if you haven't already)
```
npm install
```

# Start the server (includes automatic Prisma seeding and starts on port 3001)
```
npm run dev
```

The server API will be running on: `http://localhost:3001/`

### 4. Start the UI

Open a new terminal, navigate back to the main project directory, and start the frontend application:

```bash
# Navigate to the UI folder (assuming you are currently in `server`)
cd ..
```

# Install dependencies (if you haven't already)
```
npm install
```

# Start the frontend application
```
npm run dev
```

The UI should now be accessible at the address indicated by Vite (usually http://localhost:5173/).

🔒 Demo Credentials
The server automatically creates two demo users on startup to facilitate testing:
```
User Email: user@example.com

Admin Email: admin@example.com

Password for both: password123
```
