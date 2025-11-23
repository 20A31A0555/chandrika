"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Main Server File
const express_1 = __importDefault(require("express"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const morgan_1 = __importDefault(require("morgan"));
const compression_1 = __importDefault(require("compression"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const ejs_1 = __importDefault(require("ejs"));
const config_1 = __importDefault(require("./config/config"));
const database_1 = __importDefault(require("./config/database"));
const errorHandler_1 = require("./middleware/errorHandler");
// Import routes
const auth_1 = __importDefault(require("./routes/auth"));
const products_1 = __importDefault(require("./routes/products"));
const invoices_1 = __importDefault(require("./routes/invoices"));
const reports_1 = __importDefault(require("./routes/reports"));
const database_2 = __importDefault(require("./routes/database"));
const app = (0, express_1.default)();
// Connect to MongoDB
(0, database_1.default)();
// Middleware
app.use((0, helmet_1.default)({
    contentSecurityPolicy: false, // Disable for development
}));
app.use((0, cors_1.default)({
    origin: config_1.default.cors.origin,
    credentials: true,
}));
app.use((0, compression_1.default)());
app.use((0, morgan_1.default)(config_1.default.server.env === 'development' ? 'dev' : 'combined'));
app.use(express_1.default.json({ limit: '10mb' }));
app.use(express_1.default.urlencoded({ extended: true, limit: '10mb' }));
app.use((0, cookie_parser_1.default)());
// Static files - serve CSS, JS, and other static assets
app.use('/static', express_1.default.static(path_1.default.join(__dirname, '../static')));
app.use('/css', express_1.default.static(path_1.default.join(__dirname, '../static/css')));
app.use('/js', express_1.default.static(path_1.default.join(__dirname, '../static/js')));
app.use('/invoices', express_1.default.static(config_1.default.upload.pdfDir));
// View engine setup (serving HTML templates)
app.set('views', path_1.default.join(__dirname, '../templates'));
app.engine('html', ejs_1.default.renderFile);
app.set('view engine', 'html');
// API Routes
app.use('/api/auth', auth_1.default);
app.use('/api/products', products_1.default);
app.use('/api/invoices', invoices_1.default);
app.use('/api/reports', reports_1.default);
app.use('/api/database', database_2.default);
// Serve HTML pages
app.get('/', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/login.html'));
});
app.get('/dashboard', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/dashboard.html'));
});
app.get('/invoice', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/invoice.html'));
});
app.get('/invoice/preview', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/invoice_preview.html'));
});
app.get('/stock', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/stock.html'));
});
app.get('/reports', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/reports.html'));
});
app.get('/database-management', (req, res) => {
    res.sendFile(path_1.default.join(__dirname, '../templates/database_management.html'));
});
// PDF download route
app.get('/download/:filename', (req, res) => {
    const filename = req.params.filename;
    const filePath = path_1.default.join(config_1.default.upload.pdfDir, filename);
    if (fs_1.default.existsSync(filePath)) {
        res.download(filePath);
    }
    else {
        res.status(404).json({ success: false, error: 'PDF not found' });
    }
});
// Health check
app.get('/health', (req, res) => {
    res.json({ status: 'OK', timestamp: new Date().toISOString() });
});
// Error handlers
app.use(errorHandler_1.notFoundHandler);
app.use(errorHandler_1.errorHandler);
// Start server
const PORT = config_1.default.server.port;
const HOST = config_1.default.server.host;
app.listen(PORT, () => {
    console.log('='.repeat(50));
    console.log(`🚀 Server is running!`);
    console.log(`📍 Environment: ${config_1.default.server.env}`);
    console.log(`🌐 URL: http://${HOST}:${PORT}`);
    console.log(`🏢 Company: ${config_1.default.company.name}`);
    console.log('='.repeat(50));
});
exports.default = app;
//# sourceMappingURL=server.js.map