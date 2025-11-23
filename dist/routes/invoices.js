"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Invoice Routes
const express_1 = require("express");
const Invoice_1 = __importDefault(require("../models/Invoice"));
const Product_1 = __importDefault(require("../models/Product"));
const auth_1 = require("../middleware/auth");
const invoiceCalculator_1 = __importDefault(require("../services/invoiceCalculator"));
const invoiceValidator_1 = __importDefault(require("../services/invoiceValidator"));
const pdfGenerator_1 = __importDefault(require("../services/pdfGenerator"));
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_1.authMiddleware);
// Calculate invoice totals
router.post('/calculate', async (req, res) => {
    try {
        const { items } = req.body;
        if (!items || !Array.isArray(items) || items.length === 0) {
            res.status(400).json({ success: false, error: 'No items provided' });
            return;
        }
        // Validate items
        const invoiceItems = [];
        for (const item of items) {
            const product = await Product_1.default.findOne({ fullProductName: item.product_name });
            if (!product) {
                res.status(404).json({ success: false, error: `Product "${item.product_name}" not found` });
                return;
            }
            if (product.quantity < item.quantity) {
                res.status(400).json({
                    success: false,
                    error: `Insufficient stock for "${item.product_name}". Available: ${product.quantity}`,
                });
                return;
            }
            invoiceItems.push({
                product_name: item.product_name,
                weight: product.weight,
                quantity: Number(item.quantity),
                unit_price: Number(item.unit_price),
                total_price: Number(item.quantity) * Number(item.unit_price),
            });
        }
        const totals = invoiceCalculator_1.default.calculateInvoiceTotals(invoiceItems.map(i => ({
            productName: i.product_name,
            weight: i.weight,
            quantity: i.quantity,
            unitPrice: i.unit_price,
            totalPrice: i.total_price,
        })));
        res.json({
            success: true,
            items: invoiceItems,
            totals,
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Generate invoice
router.post('/generate', async (req, res) => {
    try {
        const { customer_name, customer_phone, customer_address, items } = req.body;
        // Validate customer info
        const customerValidation = invoiceValidator_1.default.validateCustomerInfo({
            name: customer_name,
            phone: customer_phone,
            address: customer_address,
        });
        if (!customerValidation.isValid) {
            res.status(400).json({ success: false, error: customerValidation.errors.join('; ') });
            return;
        }
        // Validate items
        const itemsValidation = invoiceValidator_1.default.validateInvoiceItems(items.map((i) => ({
            productName: i.product_name,
            quantity: Number(i.quantity),
            unitPrice: Number(i.unit_price),
        })));
        if (!itemsValidation.isValid) {
            res.status(400).json({ success: false, error: itemsValidation.errors.join('; ') });
            return;
        }
        // Check stock for all items
        for (const item of items) {
            const product = await Product_1.default.findOne({ fullProductName: item.product_name });
            if (!product) {
                res.status(404).json({ success: false, error: `Product "${item.product_name}" not found` });
                return;
            }
            if (product.quantity < item.quantity) {
                res.status(400).json({
                    success: false,
                    error: `Insufficient stock for "${item.product_name}". Available: ${product.quantity}`,
                });
                return;
            }
        }
        // Prepare items with weight info
        const invoiceItemsData = [];
        for (const item of items) {
            const product = await Product_1.default.findOne({ fullProductName: item.product_name });
            invoiceItemsData.push({
                productName: item.product_name,
                weight: product?.weight || '',
                quantity: Number(item.quantity),
                unitPrice: Number(item.unit_price),
            });
        }
        // Create invoice
        const invoiceData = invoiceCalculator_1.default.createCompleteInvoice({
            name: customer_name,
            phone: customer_phone,
            address: customer_address,
        }, invoiceItemsData);
        // Reduce stock for all items
        for (const item of items) {
            const product = await Product_1.default.findOne({ fullProductName: item.product_name });
            if (product) {
                product.quantity -= Number(item.quantity);
                await product.save();
            }
        }
        // Save invoice to database
        const invoice = new Invoice_1.default({
            invoiceNumber: invoiceData.invoiceNumber,
            customerName: invoiceData.customerName,
            customerPhone: invoiceData.customerPhone,
            customerAddress: invoiceData.customerAddress,
            items: invoiceData.items.map(i => ({
                productName: i.productName,
                weight: i.weight,
                quantity: i.quantity,
                unitPrice: i.unitPrice,
                totalPrice: i.totalPrice,
            })),
            subtotal: invoiceData.subtotal,
            cgstAmount: invoiceData.cgstAmount,
            sgstAmount: invoiceData.sgstAmount,
            totalAmount: invoiceData.totalAmount,
        });
        await invoice.save();
        // Generate PDF and stream to browser
        const pdfDoc = pdfGenerator_1.default.generateInvoicePDF(invoiceData);
        const pdfFilename = `Invoice_${invoiceData.invoiceNumber}.pdf`;
        res.setHeader('Content-Type', 'application/pdf');
        res.setHeader('Content-Disposition', `attachment; filename="${pdfFilename}"`);
        pdfDoc.pipe(res);
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Get all invoices
router.get('/', async (req, res) => {
    try {
        const page = Number(req.query.page) || 1;
        const limit = Number(req.query.limit) || 20;
        const skip = (page - 1) * limit;
        const invoices = await Invoice_1.default.find()
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        const total = await Invoice_1.default.countDocuments();
        res.json({
            success: true,
            invoices,
            pagination: {
                page,
                limit,
                total,
                totalPages: Math.ceil(total / limit),
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=invoices.js.map