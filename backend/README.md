# 🚇 MTA Easy Go Backend

Enterprise-grade Node.js + NestJS microservices backend for the MTA Easy Go NYC transit app.

## 🏗️ Architecture Overview

- **Framework**: Node.js + NestJS with TypeScript
- **Database**: PostgreSQL with Prisma ORM
- **Cache**: Redis for real-time data and sessions
- **API**: GraphQL with Apollo Server + REST endpoints
- **Real-time**: Socket.io/WebSockets for live updates
- **Authentication**: JWT with Passport.js
- **Payments**: Stripe integration + OMNY wallet support
- **Deployment**: Docker + Kubernetes ready

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- PostgreSQL (or use SQLite for development)
- Redis (optional for development)

### Installation

1. **Clone and setup**:
   ```bash
   cd backend
   ./setup.sh  # Automated setup script
   ```

2. **Manual setup**:
   ```bash
   # Install dependencies
   npm install
   
   # Generate Prisma client
   npx prisma generate
   
   # Setup database
   npx prisma db push
   
   # Start development server
   npm run start:dev
   ```

### Environment Configuration

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
# Edit .env with your configuration
```

## 📚 API Documentation

Once the server is running, visit:
- **Swagger UI**: http://localhost:3000/api/docs
- **GraphQL Playground**: http://localhost:3000/graphql

## 🏛️ Project Structure

```
backend/
├── src/
│   ├── auth/           # Authentication microservice
│   ├── transit/        # MTA data integration service
│   ├── user/           # User management service
│   ├── payment/        # OMNY & Stripe service
│   ├── notification/   # Real-time notifications
│   ├── websocket/      # WebSocket connections
│   ├── shared/         # Common utilities & modules
│   └── config/         # Configuration files
├── prisma/
│   └── schema.prisma   # Database schema
├── docker/             # Docker configurations
└── docs/               # API documentation
```

## 🔧 Available Scripts

```bash
# Development
npm run start:dev      # Start with hot reload
npm run start:debug    # Start with debugging

# Production
npm run build          # Build for production
npm run start:prod     # Start production server

# Database
npm run db:generate    # Generate Prisma client
npm run db:push        # Push schema to database
npm run db:migrate     # Run migrations
npm run db:seed        # Seed database

# Testing
npm run test           # Run unit tests
npm run test:e2e       # Run end-to-end tests
npm run test:cov       # Run tests with coverage

# Linting
npm run lint           # Run ESLint
npm run format         # Format with Prettier
```

## 🗄️ Database Schema

The Prisma schema includes comprehensive models for:

- **User Management**: Users, preferences, accessibility settings
- **Transit Data**: MTA stations, routes, real-time arrivals
- **Trip Planning**: Trip history, favorite routes, multi-modal planning
- **Payments**: OMNY accounts, payment methods, transaction history
- **Notifications**: Real-time alerts, service updates, push notifications
- **Accessibility**: Elevator status, accessibility features, user preferences

## 🔐 Security Features

- **JWT Authentication** with refresh tokens
- **Rate limiting** to prevent abuse
- **CORS** configuration for frontend integration
- **Helmet** for HTTP security headers
- **Input validation** with class-validator
- **SQL injection** protection via Prisma
- **Environment-based** configuration

## 🚀 Deployment

### Docker
```bash
# Build image
docker build -t mta-easy-go-backend .

# Run container
docker run -p 3000:3000 mta-easy-go-backend
```

### Kubernetes
```bash
# Apply configurations
kubectl apply -f k8s/
```

## 🔌 MTA Data Integration

The backend integrates with official MTA APIs:

- **GTFS Static**: Station data, routes, schedules
- **GTFS Realtime**: Live train arrivals, delays
- **Service Alerts**: Disruptions, planned work
- **Elevator Status**: Accessibility information

## 📊 Monitoring & Logging

- **Structured logging** with Winston
- **Health checks** for all services
- **Metrics collection** for performance monitoring
- **Error tracking** with comprehensive exception handling

## 🧪 Testing

Comprehensive testing suite includes:
- Unit tests for all services
- Integration tests for API endpoints
- End-to-end tests for user journeys
- Performance tests for high-load scenarios

## 🤝 Contributing

1. Follow TypeScript and NestJS best practices
2. Write tests for new features
3. Update documentation as needed
4. Follow conventional commit messages

## 📄 License

MIT License - see LICENSE file for details

---

**Built with ❤️ for NYC transit riders**
