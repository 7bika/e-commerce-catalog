# E-commerce Catalog Management System

A full-stack e-commerce catalog management system built with NestJS backend and Next.js frontend.

npm run dev on port 3000 for the frontend
npm run start:dev on port 3001 for the backend

## Project Structure

ecommerce-catalog/
├── backend/ # NestJS API server
│ ├── src/
│ │ ├── auth/ # Authentication module
│ │ ├── products/ # Products CRUD operations
│ │ ├── variants/ # Product variants management
│ │ ├── entities/ # TypeORM entities
│ │ ├── dto/ # Data transfer objects
│ │ └── app.module.ts # Main application module
│ └── package.json
├── frontend/ # Next.js management interface
│ ├── src/
│ │ ├── app/ # Next.js app router
│ │ ├── hooks/ # React hooks (useAuth)
│ │ ├── lib/ # Utility libraries
│ │ └── components/ # UI components and other components
│ └── package.json
└── docker-compose.yml # PostgreSQL database container

## Backend Architecture

- **Framework**: NestJS with TypeScript
- **Database**: PostgreSQL with TypeORM
- **Authentication**: JWT-based authentication
- **Modules**:
  - Auth: User authentication and authorization
  - Products: Product catalog management
  - Variants: Product variant management

## Frontend Architecture

- **Framework**: Next.js 15+ with App Router
- **UI**: React components with TypeScript
- **Features**:
  - Product management table
  - Variant management table
  - Authentication integration

## Database Entities

- **User**: Authentication and user management
- **Product**: Main product catalog
- **Variant**: Product variations (sizes, colors, etc.)

## Development Setup

The project uses Docker Compose for PostgreSQL database and can be run locally with npm scripts for both backend and frontend. check the `docker-compose.yml` file for more details and the scripts for more informations.
