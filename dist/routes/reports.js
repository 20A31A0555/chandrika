"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// Reports Routes
const express_1 = require("express");
const Invoice_1 = __importDefault(require("../models/Invoice"));
const Product_1 = __importDefault(require("../models/Product"));
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
// All routes require authentication
router.use(auth_1.authMiddleware);
// Helper function to get date filter
function getDateFilter(period) {
    const now = new Date();
    switch (period) {
        case 'daily':
            now.setHours(0, 0, 0, 0);
            return now;
        case 'weekly':
            now.setDate(now.getDate() - 7);
            return now;
        case 'monthly':
            now.setDate(now.getDate() - 30);
            return now;
        default:
            return null;
    }
}
// Get summary stats
router.get('/summary/:period', async (req, res) => {
    try {
        const { period } = req.params;
        if (!['daily', 'weekly', 'monthly'].includes(period)) {
            res.status(400).json({ success: false, error: 'Invalid period' });
            return;
        }
        const dateFilter = getDateFilter(period);
        const query = dateFilter ? { createdAt: { $gte: dateFilter } } : {};
        // Total invoices
        const totalInvoices = await Invoice_1.default.countDocuments(query);
        // Total revenue
        const revenueResult = await Invoice_1.default.aggregate([
            { $match: query },
            { $group: { _id: null, total: { $sum: '$totalAmount' } } },
        ]);
        const totalRevenue = revenueResult[0]?.total || 0;
        // Total products sold
        const productsSoldResult = await Invoice_1.default.aggregate([
            { $match: query },
            { $unwind: '$items' },
            { $group: { _id: null, total: { $sum: '$items.quantity' } } },
        ]);
        const totalProductsSold = productsSoldResult[0]?.total || 0;
        // Unique customers
        const uniqueCustomers = await Invoice_1.default.distinct('customerName', query);
        // Total damaged products
        const damagedResult = await Product_1.default.aggregate([
            { $group: { _id: null, total: { $sum: '$damagedQuantity' } } },
        ]);
        const totalDamagedProducts = damagedResult[0]?.total || 0;
        // Damaged value
        const damagedValueResult = await Product_1.default.aggregate([
            { $match: { damagedQuantity: { $gt: 0 } } },
            {
                $group: {
                    _id: null,
                    total: { $sum: { $multiply: ['$damagedQuantity', '$costPrice'] } },
                },
            },
        ]);
        const damagedValue = damagedValueResult[0]?.total || 0;
        // Calculate profit
        const profitResult = await Invoice_1.default.aggregate([
            { $match: query },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.productName',
                    foreignField: 'fullProductName',
                    as: 'product',
                },
            },
            { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: null,
                    totalProfit: {
                        $sum: {
                            $multiply: [
                                '$items.quantity',
                                { $subtract: ['$items.unitPrice', { $ifNull: ['$product.costPrice', 0] }] },
                            ],
                        },
                    },
                },
            },
        ]);
        const totalProfit = profitResult[0]?.totalProfit || 0;
        res.json({
            success: true,
            data: {
                total_invoices: totalInvoices,
                total_revenue: totalRevenue,
                total_profit: totalProfit,
                total_products_sold: totalProductsSold,
                total_damaged_products: totalDamagedProducts,
                damaged_value: damagedValue,
                unique_customers: uniqueCustomers.length,
            },
        });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Get sales report
router.get('/sales/:period', async (req, res) => {
    try {
        const { period } = req.params;
        if (!['daily', 'weekly', 'monthly'].includes(period)) {
            res.status(400).json({ success: false, error: 'Invalid period' });
            return;
        }
        const dateFilter = getDateFilter(period);
        const matchStage = dateFilter ? { createdAt: { $gte: dateFilter } } : {};
        const salesData = await Invoice_1.default.aggregate([
            { $match: matchStage },
            { $unwind: '$items' },
            {
                $group: {
                    _id: { productName: '$items.productName', weight: '$items.weight' },
                    total_quantity: { $sum: '$items.quantity' },
                    total_revenue: { $sum: '$items.totalPrice' },
                    times_sold: { $sum: 1 },
                },
            },
            {
                $project: {
                    _id: 0,
                    product_name: {
                        $cond: {
                            if: { $ne: ['$_id.weight', ''] },
                            then: { $concat: ['$_id.productName', ' (', '$_id.weight', ')'] },
                            else: '$_id.productName',
                        },
                    },
                    total_quantity: 1,
                    total_revenue: 1,
                    times_sold: 1,
                    avg_price: { $divide: ['$total_revenue', '$total_quantity'] },
                },
            },
            { $sort: { total_quantity: -1 } },
        ]);
        res.json({ success: true, data: salesData });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Get profit report
router.get('/profit/:period', async (req, res) => {
    try {
        const { period } = req.params;
        if (!['daily', 'weekly', 'monthly'].includes(period)) {
            res.status(400).json({ success: false, error: 'Invalid period' });
            return;
        }
        const dateFilter = getDateFilter(period);
        const matchStage = dateFilter ? { createdAt: { $gte: dateFilter } } : {};
        const profitData = await Invoice_1.default.aggregate([
            { $match: matchStage },
            { $unwind: '$items' },
            {
                $lookup: {
                    from: 'products',
                    localField: 'items.productName',
                    foreignField: 'fullProductName',
                    as: 'product',
                },
            },
            { $unwind: { path: '$product', preserveNullAndEmptyArrays: true } },
            {
                $group: {
                    _id: { productName: '$items.productName', weight: '$items.weight' },
                    total_sold: { $sum: '$items.quantity' },
                    total_revenue: { $sum: '$items.totalPrice' },
                    total_cost: {
                        $sum: { $multiply: ['$items.quantity', { $ifNull: ['$product.costPrice', 0] }] },
                    },
                },
            },
            {
                $project: {
                    _id: 0,
                    product_name: {
                        $cond: {
                            if: { $ne: ['$_id.weight', ''] },
                            then: { $concat: ['$_id.productName', ' (', '$_id.weight', ')'] },
                            else: '$_id.productName',
                        },
                    },
                    total_sold: 1,
                    total_revenue: 1,
                    total_cost: 1,
                    profit: { $subtract: ['$total_revenue', '$total_cost'] },
                    profit_margin: {
                        $cond: {
                            if: { $gt: ['$total_revenue', 0] },
                            then: {
                                $multiply: [
                                    { $divide: [{ $subtract: ['$total_revenue', '$total_cost'] }, '$total_revenue'] },
                                    100,
                                ],
                            },
                            else: 0,
                        },
                    },
                },
            },
            { $sort: { profit: -1 } },
        ]);
        res.json({ success: true, data: profitData });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
// Get top products
router.get('/top-products/:period', async (req, res) => {
    try {
        const { period } = req.params;
        if (!['daily', 'weekly', 'monthly'].includes(period)) {
            res.status(400).json({ success: false, error: 'Invalid period' });
            return;
        }
        const dateFilter = getDateFilter(period);
        const matchStage = dateFilter ? { createdAt: { $gte: dateFilter } } : {};
        const topProducts = await Invoice_1.default.aggregate([
            { $match: matchStage },
            { $unwind: '$items' },
            {
                $group: {
                    _id: { productName: '$items.productName', weight: '$items.weight' },
                    total_sold: { $sum: '$items.quantity' },
                    total_revenue: { $sum: '$items.totalPrice' },
                    times_ordered: { $sum: 1 },
                },
            },
            {
                $project: {
                    _id: 0,
                    product_name: {
                        $cond: {
                            if: { $ne: ['$_id.weight', ''] },
                            then: { $concat: ['$_id.productName', ' (', '$_id.weight', ')'] },
                            else: '$_id.productName',
                        },
                    },
                    total_sold: 1,
                    total_revenue: 1,
                    times_ordered: 1,
                    avg_quantity_per_order: { $divide: ['$total_sold', '$times_ordered'] },
                },
            },
            { $sort: { total_sold: -1 } },
            { $limit: 10 },
        ]);
        res.json({ success: true, data: topProducts });
    }
    catch (error) {
        res.status(500).json({ success: false, error: error.message });
    }
});
exports.default = router;
//# sourceMappingURL=reports.js.map