"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Database Management Routes
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const csv_parser_1 = __importDefault(require("csv-parser"));
const auth_1 = require("../middleware/auth");
const Product_1 = __importDefault(require("../models/Product"));
const config_1 = __importDefault(require("../config/config"));
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_1.authMiddleware);
// Configure multer for file uploads (memory storage for Vercel compatibility)
const upload = (0, multer_1.default)({
    storage: multer_1.default.memoryStorage(),
    limits: {
        fileSize: config_1.default.upload.maxFileSize,
    },
    fileFilter: (req, file, cb) => {
        if (file.mimetype === 'text/csv' || file.originalname.endsWith('.csv')) {
            cb(null, true);
        }
        else {
            cb(new Error('Only CSV files are allowed'));
        }
    },
});
// Preview CSV file
router.post('/preview', upload.single('csvFile'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, error: 'No file uploaded' });
            return;
        }
        const results = [];
        const { Readable } = require('stream');
        const bufferStream = Readable.from(req.file.buffer);
        bufferStream
            .pipe((0, csv_parser_1.default)())
            .on('data', (data) => {
            if (results.length < 5) {
                results.push(data);
            }
        })
            .on('end', () => {
            const columns = results.length > 0 ? Object.keys(results[0]) : [];
            res.json({
                success: true,
                columns,
                preview: results,
                total_rows: results.length,
            });
        })
            .on('error', (error) => {
            res.status(500).json({ success: false, error: error.message });
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Upload and import CSV file
router.post('/upload', upload.single('csvFile'), async (req, res) => {
    try {
        if (!req.file) {
            res.status(400).json({ success: false, error: 'No file uploaded' });
            return;
        }
        const results = [];
        const { Readable } = require('stream');
        const bufferStream = Readable.from(req.file.buffer);
        bufferStream
            .pipe((0, csv_parser_1.default)())
            .on('data', (data) => {
            results.push(data);
        })
            .on('end', async () => {
            try {
                let imported = 0;
                let skipped = 0;
                const errors = [];
                console.log(`Processing ${results.length} rows from CSV`);
                // Debug: Show first row structure
                if (results.length > 0) {
                    console.log('First row keys:', Object.keys(results[0]));
                    console.log('First row values:', Object.values(results[0]));
                }
                for (const row of results) {
                    try {
                        // Debug: show all keys and values
                        const keys = Object.keys(row);
                        console.log('Row keys:', keys);
                        console.log('Row values:', Object.values(row));
                        // Try direct access first
                        let productName = row['Product'];
                        let weight = row['Weight'];
                        let quantity = row['Quantity'];
                        let costPrice = row['Cost Price'];
                        let sellingPrice = row['Selling Price'];
                        // If direct access fails, try finding keys
                        if (!productName) {
                            const productKey = keys.find(k => k.trim().toLowerCase() === 'product');
                            productName = productKey ? row[productKey] : '';
                        }
                        if (!weight) {
                            const weightKey = keys.find(k => k.trim().toLowerCase() === 'weight');
                            weight = weightKey ? row[weightKey] : '';
                        }
                        if (!quantity) {
                            const qtyKey = keys.find(k => k.trim().toLowerCase() === 'quantity');
                            quantity = qtyKey ? row[qtyKey] : '0';
                        }
                        if (!costPrice) {
                            const costKey = keys.find(k => k.trim().toLowerCase() === 'cost price');
                            costPrice = costKey ? row[costKey] : '0';
                        }
                        if (!sellingPrice) {
                            const sellKey = keys.find(k => k.trim().toLowerCase().includes('sell'));
                            sellingPrice = sellKey ? row[sellKey] : '0';
                            console.log('Selling price key found:', sellKey, 'Value:', sellingPrice);
                        }
                        // Convert to proper types
                        productName = (productName || '').toString().trim();
                        weight = (weight || '').toString().trim();
                        const qty = parseInt(quantity) || 0;
                        const cost = parseFloat(costPrice) || 0;
                        const selling = parseFloat(sellingPrice) || 0;
                        console.log(`Extracted: Product="${productName}", Weight="${weight}", Qty=${qty}, Cost=${cost}, Selling=${selling}`);
                        // Create full product name
                        const fullProductName = weight ? `${productName} (${weight})` : productName;
                        console.log(`Full product name: ${fullProductName}`);
                        // Check if product exists
                        const existingProduct = await Product_1.default.findOne({ fullProductName });
                        if (existingProduct) {
                            console.log(`Updating existing product: ${fullProductName}`);
                            // Update existing product
                            existingProduct.productName = productName;
                            existingProduct.weight = weight;
                            existingProduct.quantity = qty;
                            existingProduct.costPrice = cost;
                            existingProduct.sellingPrice = selling;
                            await existingProduct.save();
                            imported++;
                            console.log(`✓ Updated: ${fullProductName}`);
                        }
                        else {
                            console.log(`Creating new product: ${fullProductName}`);
                            // Create new product
                            const product = new Product_1.default({
                                productName,
                                weight,
                                quantity: qty,
                                costPrice: cost,
                                sellingPrice: selling,
                            });
                            await product.save();
                            imported++;
                            console.log(`✓ Created: ${fullProductName}`);
                        }
                    }
                    catch (error) {
                        skipped++;
                        const errorMsg = `Error processing row: ${error.message}`;
                        errors.push(errorMsg);
                        console.error('❌ ERROR:', errorMsg);
                        console.error('Stack:', error.stack);
                    }
                }
                console.log(`Import complete: ${imported} imported, ${skipped} skipped`);
                res.json({
                    success: true,
                    message: `Database updated successfully! Imported ${imported} products, skipped ${skipped}.`,
                    imported,
                    skipped,
                    errors: errors.length > 0 ? errors.slice(0, 5) : undefined,
                    redirect: true,
                });
            }
            catch (error) {
                console.error('Import error:', error);
                res.status(500).json({ success: false, error: error.message });
            }
        })
            .on('error', (error) => {
            res.status(500).json({ success: false, error: error.message });
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=database.js.map