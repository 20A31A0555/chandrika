// Main Server File
import express, { Application } from 'express';
import cookieParser from 'cookie-parser';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import ejs from 'ejs';
import config from './config/config';
import connectDatabase from './config/database';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

// Import routes
import authRoutes from './routes/auth';
import productRoutes from './routes/products';
import invoiceRoutes from './routes/invoices';
import reportRoutes from './routes/reports';
import databaseRoutes from './routes/database';

const app: Application = express();

// Connect to MongoDB
connectDatabase();

// Middleware
app.use(helmet({
  contentSecurityPolicy: false, // Disable for development
}));
app.use(cors({
  origin: config.cors.origin,
  credentials: true,
}));
app.use(compression());
app.use(morgan(config.server.env === 'development' ? 'dev' : 'combined'));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// Static files - serve CSS, JS, and other static assets
app.use('/static', express.static(path.join(__dirname, '../static')));
app.use('/css', express.static(path.join(__dirname, '../static/css')));
app.use('/js', express.static(path.join(__dirname, '../static/js')));
app.use('/invoices', express.static(config.upload.pdfDir));

// View engine setup (serving HTML templates)
app.set('views', path.join(__dirname, '../templates'));
app.engine('html', ejs.renderFile);
app.set('view engine', 'html');

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/invoices', invoiceRoutes);
app.use('/api/reports', reportRoutes);
app.use('/api/database', databaseRoutes);

// Serve HTML pages
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/login.html'));
});

app.get('/dashboard', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/dashboard.html'));
});

app.get('/invoice', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/invoice.html'));
});

app.get('/invoice/preview', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/invoice_preview.html'));
});

app.get('/stock', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/stock.html'));
});

app.get('/reports', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/reports.html'));
});

app.get('/database-management', (req, res) => {
  res.sendFile(path.join(__dirname, '../templates/database_management.html'));
});

// PDF download route
app.get('/download/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(config.upload.pdfDir, filename);
  
  if (fs.existsSync(filePath)) {
    res.download(filePath);
  } else {
    res.status(404).json({ success: false, error: 'PDF not found' });
  }
});

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handlers
app.use(notFoundHandler);
app.use(errorHandler);

// Export the app for serverless deployment (Vercel)
export default app;

// Start server only in development (not on Vercel)
if (process.env.NODE_ENV !== 'production' || process.env.VERCEL !== '1') {
  const PORT = config.server.port;
  const HOST = config.server.host;

  app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 Server is running!`);
    console.log(`📍 Environment: ${config.server.env}`);
    console.log(`🌐 URL: http://${HOST}:${PORT}`);
    console.log(`🏢 Company: ${config.company.name}`);
    console.log('='.repeat(50));
  });
}
