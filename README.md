# Chandrika Enterprises - Invoice Management System (TypeScript/Node.js)

## 🚀 Complete Rewrite with TypeScript, Express, and MongoDB

This is a complete transformation of the Flask-based invoice management system into a robust, modular TypeScript/Node.js application with MongoDB.

## 📋 Table of Contents

- [Features](#features)
- [Technology Stack](#technology-stack)
- [Project Structure](#project-structure)
- [Installation](#installation)
- [Configuration](#configuration)
- [Database Setup](#database-setup)
- [Running the Application](#running-the-application)
- [API Documentation](#api-documentation)
- [Deployment](#deployment)

## ✨ Features

All original functionality has been preserved and enhanced:

- ✅ **User Authentication** - JWT-based auth with bcrypt password hashing
- ✅ **Product Management** - Full CRUD operations with product variants (weight/size)
- ✅ **Damaged Stock Tracking** - Mark and restore damaged inventory
- ✅ **Invoice Generation** - Create professional PDF invoices
- ✅ **Real-time Reports** - Sales, profit, and analytics
- ✅ **CSV Import/Export** - Bulk data operations
- ✅ **Stock Management** - Real-time inventory tracking
- ✅ **Responsive UI** - Modern, mobile-friendly interface

## 🛠️ Technology Stack

### Backend
- **TypeScript** - Type-safe JavaScript
- **Node.js** - Runtime environment
- **Express.js** - Web framework
- **MongoDB** - NoSQL database (cloud-based with MongoDB Atlas)
- **Mongoose** - ODM for MongoDB

### Security & Middleware
- **JWT** - JSON Web Tokens for authentication
- **Bcrypt** - Password hashing
- **Helmet** - Security headers
- **CORS** - Cross-origin resource sharing
- **Express Rate Limit** - API rate limiting
- **Express Validator** - Input validation

### Utilities
- **PDFKit** - PDF generation
- **Multer** - File upload handling
- **CSV Parser** - CSV processing
- **Morgan** - HTTP request logging
- **Compression** - Response compression

## 📁 Project Structure

```
invoice-system/
├── src/
│   ├── config/
│   │   ├── config.ts              # Application configuration
│   │   └── database.ts            # MongoDB connection
│   ├── models/
│   │   ├── User.ts                # User model
│   │   ├── Product.ts             # Product model
│   │   └── Invoice.ts             # Invoice model
│   ├── services/
│   │   ├── invoiceCalculator.ts   # Invoice calculations
│   │   ├── invoiceValidator.ts    # Input validation
│   │   └── pdfGenerator.ts        # PDF generation
│   ├── middleware/
│   │   ├── auth.ts                # Authentication middleware
│   │   ├── errorHandler.ts        # Error handling
│   │   └── validation.ts          # Request validation
│   ├── routes/
│   │   ├── auth.ts                # Authentication routes
│   │   ├── products.ts            # Product management
│   │   ├── invoices.ts            # Invoice operations
│   │   ├── reports.ts             # Analytics & reports
│   │   └── database.ts            # Database management
│   └── server.ts                  # Main application entry
├── templates/                     # HTML templates
│   ├── login.html
│   ├── index.html
│   ├── invoice.html
│   ├── stock.html
│   ├── reports.html
│   └── database_management.html
├── static/                        # Static assets
│   ├── css/
│   │   └── style.css
│   └── js/
│       └── main.js
├── invoices/                      # Generated PDF invoices
├── uploads/                       # Uploaded CSV files
├── dist/                          # Compiled JavaScript (generated)
├── package.json
├── tsconfig.json
├── nodemon.json
├── .env.example
└── README.md
```

## 🔧 Installation

### Prerequisites

- Node.js >= 18.0.0
- npm >= 9.0.0
- MongoDB Atlas account (or local MongoDB)

### Steps

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "invoice - Copy"
   ```

2. **Install dependencies**
   ```powershell
   npm install
   ```

3. **Set up environment variables**
   ```powershell
   Copy-Item .env.example .env
   ```

4. **Edit `.env` file** with your configuration:
   ```env
   MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/invoice_system
   JWT_SECRET=your-secret-key-here
   SESSION_SECRET=your-session-secret-here
   ```

## 💾 Database Setup

### MongoDB Atlas (Recommended for Production)

1. **Create MongoDB Atlas Account**
   - Go to [https://www.mongodb.com/cloud/atlas](https://www.mongodb.com/cloud/atlas)
   - Sign up for free tier

2. **Create a Cluster**
   - Choose a cloud provider (AWS, Google Cloud, or Azure)
   - Select a region close to your users
   - Choose M0 Sandbox (Free tier)

3. **Create Database User**
   - Go to Database Access
   - Add new database user
   - Set username and password
   - Grant read/write access

4. **Whitelist IP Address**
   - Go to Network Access
   - Add IP Address
   - For development: Allow access from anywhere (0.0.0.0/0)
   - For production: Add specific IP addresses

5. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database user password
   - Update `MONGODB_URI` in `.env` file

### Create Default Admin User

The application will automatically create a default admin user on first run:
- **Username**: `admin`
- **Password**: `admin123`

**⚠️ Important**: Change this password immediately after first login!

## 🚀 Running the Application

### Development Mode

```powershell
npm run dev
```

This starts the server with hot-reload enabled using nodemon.

### Build for Production

```powershell
npm run build
```

### Run Production Build

```powershell
npm start
```

### Access the Application

Open your browser and navigate to:
```
http://localhost:5000
```

Default login credentials:
- Username: `admin`
- Password: `admin123`

## 📚 API Documentation

### Authentication

#### POST `/api/auth/login`
Login user and receive JWT token

**Request:**
```json
{
  "username": "admin",
  "password": "admin123"
}
```

**Response:**
```json
{
  "success": true,
  "message": "Welcome back, Administrator!",
  "user": {
    "id": "...",
    "username": "admin",
    "fullName": "Administrator",
    "email": "admin@company.com"
  },
  "token": "eyJhbGciOiJIUzI1NiIs..."
}
```

#### POST `/api/auth/logout`
Logout current user

#### POST `/api/auth/register`
Register new user

**Request:**
```json
{
  "username": "newuser",
  "password": "password123",
  "email": "user@example.com",
  "fullName": "John Doe"
}
```

### Products

#### GET `/api/products`
Get all products

#### GET `/api/products/:fullProductName`
Get specific product details

#### POST `/api/products`
Add new product

**Request:**
```json
{
  "productName": "Laptop",
  "weight": "15-inch",
  "quantity": 10,
  "costPrice": 40000,
  "sellingPrice": 45000
}
```

#### PUT `/api/products/stock`
Update product stock quantity

#### PUT `/api/products/damaged`
Mark products as damaged

#### PUT `/api/products/restore`
Restore damaged products to available stock

#### GET `/api/products/damaged-report`
Get damaged products report

#### GET `/api/products/export`
Export all products to CSV

### Invoices

#### POST `/api/invoices/calculate`
Calculate invoice totals before generation

#### POST `/api/invoices/generate`
Generate and save invoice with PDF

**Request:**
```json
{
  "customer_name": "John Doe",
  "customer_phone": "9876543210",
  "customer_address": "123 Main Street",
  "items": [
    {
      "product_name": "Laptop (15-inch)",
      "quantity": 1,
      "unit_price": 45000
    }
  ]
}
```

#### GET `/api/invoices`
Get all invoices (paginated)

#### GET `/download/:filename`
Download generated PDF invoice

### Reports

#### GET `/api/reports/summary/:period`
Get summary statistics (daily/weekly/monthly)

#### GET `/api/reports/sales/:period`
Get sales report by product

#### GET `/api/reports/profit/:period`
Get profit analysis

#### GET `/api/reports/top-products/:period`
Get most sold products

### Database Management

#### POST `/api/database/upload`
Upload CSV file to update database

#### POST `/api/database/preview`
Preview CSV file before import

## 🌐 Deployment

### Environment Variables for Production

Update your `.env` file for production:

```env
NODE_ENV=production
MONGODB_URI=<your-mongodb-atlas-uri>
JWT_SECRET=<strong-random-secret>
SESSION_SECRET=<strong-random-secret>
CORS_ORIGIN=https://yourdomain.com
```

### Deployment Options

#### Option 1: Vercel (Recommended for Serverless)

1. Install Vercel CLI:
   ```powershell
   npm install -g vercel
   ```

2. Deploy:
   ```powershell
   vercel --prod
   ```

#### Option 2: Heroku

1. Install Heroku CLI
2. Create Heroku app:
   ```powershell
   heroku create your-app-name
   ```

3. Set environment variables:
   ```powershell
   heroku config:set MONGODB_URI=<your-uri>
   heroku config:set JWT_SECRET=<your-secret>
   ```

4. Deploy:
   ```powershell
   git push heroku main
   ```

#### Option 3: VPS (DigitalOcean, AWS EC2, etc.)

1. SSH into your server
2. Install Node.js and PM2
3. Clone repository
4. Install dependencies and build:
   ```bash
   npm install
   npm run build
   ```

5. Start with PM2:
   ```bash
   pm2 start dist/server.js --name invoice-system
   pm2 startup
   pm2 save
   ```

## 🔒 Security Best Practices

1. **Change Default Credentials** - Update admin password immediately
2. **Use Strong Secrets** - Generate strong JWT and session secrets
3. **HTTPS Only** - Use HTTPS in production
4. **Environment Variables** - Never commit `.env` file
5. **Rate Limiting** - Already configured for API protection
6. **Input Validation** - All inputs are validated
7. **SQL Injection Prevention** - MongoDB with Mongoose provides protection
8. **XSS Protection** - Helmet middleware enabled

## 📝 Migration from Python/Flask

### Data Migration

1. **Export from SQLite:**
   Run the old Python application and export all products to CSV

2. **Import to MongoDB:**
   Use the database management page to upload the CSV file

### Key Differences

| Feature | Python/Flask | TypeScript/Node.js |
|---------|--------------|-------------------|
| Database | SQLite (file-based) | MongoDB Atlas (cloud) |
| Authentication | Session-based | JWT-based |
| Type Safety | Dynamic typing | Static typing |
| Async Operations | Sync with threading | Native async/await |
| PDF Generation | ReportLab | PDFKit |
| Deployment | Traditional hosting | Serverless-ready |

## 🐛 Troubleshooting

### MongoDB Connection Issues

- Check if IP address is whitelisted in MongoDB Atlas
- Verify connection string format
- Ensure database user has correct permissions

### Build Errors

```powershell
# Clean and rebuild
npm run clean
npm install
npm run build
```

### Port Already in Use

Change the port in `.env`:
```env
PORT=3000
```

## 📄 License

MIT License - See LICENSE file for details

## 👥 Support

For issues and questions:
- Email: chandrikaenterprisessamalkot@gmail.com
- Phone: +91 9441942122

## 🎯 Next Steps

After installation:

1. ✅ Change default admin password
2. ✅ Configure MongoDB Atlas properly
3. ✅ Import existing product data via CSV
4. ✅ Test invoice generation
5. ✅ Set up automated backups
6. ✅ Configure production environment
7. ✅ Deploy to production server

---

**Built with ❤️ for Chandrika Enterprises**
