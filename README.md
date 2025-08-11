# Price Optimization Tool

A comprehensive full-stack web application for product management, demand forecasting, and price optimization. Built with modern technologies to provide an intuitive interface for managing product catalogs and optimizing pricing strategies.

## 🚀 Features

### Core Functionality
- **Product Management**: Complete CRUD operations for product catalog
- **Demand Forecasting**: Advanced algorithms for predicting product demand
- **Price Optimization**: Intelligent pricing recommendations based on market analysis
- **Role-Based Access Control**: Admin, Supplier, and Buyer roles with different permissions
- **Real-time Analytics**: Interactive charts and data visualization
- **Responsive Design**: Modern, mobile-friendly interface

### Key Features
- **Advanced Search & Filtering**: Find products quickly with category and name filters
- **Demand Forecast Charts**: Visual representation of demand trends over time
- **Price Optimization Algorithms**: Sophisticated pricing models considering multiple factors
- **Sticky Action Buttons**: User-friendly interface with persistent action controls
- **Data Export/Import**: CSV support for bulk data operations

## 🛠 Tech Stack

### Backend
- **Framework**: Flask 3.0.3
- **Database**: SQLAlchemy 2.0.32 with SQLite/PostgreSQL support
- **Authentication**: JWT-based authentication with Flask-JWT-Extended
- **API Documentation**: Marshmallow for serialization
- **Database Migrations**: Flask-Migrate with Alembic
- **CORS**: Cross-origin resource sharing support

### Frontend
- **Framework**: React 18.3.1 with TypeScript
- **Build Tool**: Vite 5.4.1
- **Routing**: React Router DOM 6.26.2
- **Charts**: Recharts 2.12.7 for data visualization
- **Styling**: Custom CSS with modern design principles

### Database
- **Primary**: SQLite (development) / PostgreSQL (production)
- **ORM**: SQLAlchemy with declarative models
- **Migrations**: Alembic for schema versioning

## 📋 Prerequisites

Before setting up the project, ensure you have the following installed:

- **Python**: 3.10 or higher
- **Node.js**: 18 or higher
- **npm**: Latest version
- **Git**: For version control
- **PowerShell**: (Windows users) or equivalent shell

## 🚀 Quick Start

### 1. Clone the Repository
```bash
git clone <repository-url>
cd price-optimization-tool
```

### 2. Backend Setup

#### Create Virtual Environment
```bash
cd backend
python -m venv .venv

# Windows
.venv\Scripts\Activate.ps1

# macOS/Linux
source .venv/bin/activate
```

#### Install Dependencies
```bash
pip install -r requirements.txt
```

#### Environment Configuration
Create a `.env` file in the `backend/` directory:
```env
FLASK_ENV=development
SECRET_KEY=your-secret-key-here
JWT_SECRET_KEY=your-jwt-secret-key-here
DATABASE_URL=sqlite:///dev.db
CORS_ORIGINS=http://localhost:5173
```

#### Database Setup
```bash
# Initialize database
python -m flask --app app:create_app db init

# Create initial migration
python -m flask --app app:create_app db migrate -m "initial migration"

# Apply migrations
python -m flask --app app:create_app db upgrade

# Seed database with sample data
python seed.py
```

#### Start Backend Server
```bash
python -m flask --app app:create_app run --host 0.0.0.0 --port 5000
```

The backend will be available at `http://localhost:5000`

### 3. Frontend Setup

#### Install Dependencies
```bash
cd frontend
npm install
```

#### Start Development Server
```bash
npm run dev -- --host
```

The frontend will be available at `http://localhost:5173`

## 👥 User Roles & Access

### Admin User
- **Email**: admin@gmail.com
- **Password**: Admin@123
- **Permissions**: Full access to all features

### Role Permissions

#### Admin
- ✅ Full CRUD operations on products
- ✅ Access to demand forecasting
- ✅ Price optimization features
- ✅ User management
- ✅ System configuration

#### Supplier
- ✅ Create and manage products
- ✅ View demand forecasts
- ✅ Access pricing optimization
- ❌ User management

#### Buyer
- ✅ View products (read-only)
- ✅ View demand forecasts
- ❌ Product management
- ❌ Price optimization

## 📊 API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `GET /api/auth/verify` - Email verification

### Products
- `GET /api/products` - List all products
- `POST /api/products` - Create new product
- `PUT /api/products/<id>` - Update product
- `DELETE /api/products/<id>` - Delete product
- `GET /api/products/search` - Search products

### Pricing & Forecasting
- `POST /api/pricing/forecast` - Generate demand forecast
- `POST /api/pricing/optimize` - Optimize product pricing

## 🎯 Key Features Explained

### Demand Forecasting Algorithm
The application implements a sophisticated demand forecasting algorithm that considers:

1. **Price Elasticity**: How demand changes with price variations
2. **Market Growth**: Compound annual growth rate with acceleration
3. **Seasonal Effects**: Cyclical patterns using sine functions
4. **Market Saturation**: Demand growth slowdown as market approaches saturation
5. **Competitive Pressure**: Increasing competition over time
6. **Technology Impact**: Innovation effects on demand

### Price Optimization
The price optimization algorithm:
- Analyzes cost structures and current performance
- Considers demand elasticity
- Provides revenue-maximizing price recommendations
- Ensures prices remain above cost and competitive

### Interactive Charts
- **Demand Forecast Charts**: Multi-year projections with product comparisons
- **Price Trajectory Visualization**: Visual representation of pricing strategies
- **Responsive Design**: Charts adapt to different screen sizes

## 🎨 UI/UX Features

### Modern Design
- **Dark Theme**: Professional dark interface with teal accents
- **Responsive Layout**: Works seamlessly on desktop and mobile
- **Sticky Navigation**: Persistent action buttons for better UX
- **Loading States**: Smooth loading indicators and error handling

### User Experience
- **Intuitive Navigation**: Clear menu structure and breadcrumbs
- **Real-time Feedback**: Immediate response to user actions
- **Data Visualization**: Charts and graphs for better data understanding
- **Search & Filter**: Advanced filtering capabilities

## 🔧 Development Understanding & Challenges

### Project Scope & Problem Statement
This project was developed as a comprehensive price optimization tool that addresses the complex needs of product management and pricing strategy. The core problem statement was clear: create a full-stack application that allows users to manage products, forecast demand, and optimize pricing strategies through an intuitive interface.

### Development Challenges & Learning Journey

#### Frontend Development Challenges
- **Styling Complexity**: Implementing a modern, responsive design with custom CSS required significant effort to achieve the desired professional appearance
- **Chart Implementation**: Creating interactive data visualizations using SVG and custom chart components was a new learning experience
- **State Management**: Managing complex state interactions between components, especially for the demand forecasting modal
- **Responsive Design**: Ensuring the application works seamlessly across different screen sizes and devices

#### Backend Development Challenges
- **Algorithm Implementation**: Developing sophisticated demand forecasting algorithms that consider multiple market factors
- **Data Structure Design**: Creating efficient database schemas and API responses for complex data relationships
- **Authentication System**: Implementing secure JWT-based authentication with role-based access control
- **API Design**: Creating RESTful endpoints that provide both functionality and good user experience

#### Key Learning Outcomes
- **Modern Web Development**: Gained hands-on experience with React, TypeScript, and modern CSS techniques
- **Data Visualization**: Learned to create custom charts and graphs for better data presentation
- **Full-Stack Architecture**: Understanding the complete flow from frontend to backend to database
- **User Experience Design**: Importance of intuitive interfaces and responsive design
- **Algorithm Development**: Implementing complex business logic for demand forecasting and price optimization

### Technical Decisions & Architecture

#### Frontend Architecture
- **Component-Based Design**: Reusable React components for maintainability
- **TypeScript Integration**: Type safety and better development experience
- **Custom CSS Framework**: Tailored styling system for consistent design
- **Responsive Layout**: Mobile-first approach with CSS Grid and Flexbox

#### Backend Architecture
- **Flask Framework**: Lightweight and flexible Python web framework
- **SQLAlchemy ORM**: Database abstraction and migration support
- **JWT Authentication**: Secure token-based authentication system
- **Data Validation**: Marshmallow schemas for robust API validation

#### Algorithm Design
The demand forecasting and price optimization algorithms were designed to be:
- **Realistic**: Based on actual market dynamics and economic principles
- **Configurable**: Parameters can be adjusted for different business scenarios
- **Scalable**: Can handle multiple products and extended time periods
- **Visual**: Results are presented through intuitive charts and graphs

### Development Process Insights
The development process revealed the importance of:
- **Iterative Design**: Continuous refinement of UI/UX based on functionality requirements
- **Performance Optimization**: Balancing feature richness with application performance
- **User Feedback**: Incorporating user experience considerations throughout development
- **Code Maintainability**: Writing clean, documented code for future scalability

## 🚀 Deployment

### Production Setup
1. **Database**: Use PostgreSQL for production
2. **Environment Variables**: Configure production environment variables
3. **Static Files**: Build frontend for production
4. **Web Server**: Use Gunicorn or similar WSGI server
5. **Reverse Proxy**: Configure Nginx for static files and load balancing

### Environment Variables (Production)
```env
FLASK_ENV=production
SECRET_KEY=your-production-secret-key
JWT_SECRET_KEY=your-production-jwt-secret
DATABASE_URL=postgresql://user:password@localhost/dbname
CORS_ORIGINS=https://yourdomain.com
```

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request


**Note**: This application is designed for educational and demonstration purposes. For production use, additional security measures, error handling, and testing should be implemented.
