"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
// Invoice Calculator Service
const uuid_1 = require("uuid");
class InvoiceCalculator {
    /**
     * Generate unique invoice number
     */
    generateInvoiceNumber() {
        const timestamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
        const uniqueId = (0, uuid_1.v4)().slice(0, 6).toUpperCase();
        return `INV-${timestamp}-${uniqueId}`;
    }
    /**
     * Calculate total for a single item
     */
    calculateItemTotal(unitPrice, quantity) {
        return Math.round(unitPrice * quantity * 100) / 100;
    }
    /**
     * Calculate subtotal from all items
     */
    calculateSubtotal(items) {
        const total = items.reduce((sum, item) => sum + item.totalPrice, 0);
        return Math.round(total * 100) / 100;
    }
    /**
     * Calculate final total amount (no additional GST since already included in prices)
     */
    calculateTotalAmount(subtotal) {
        return Math.round(subtotal * 100) / 100;
    }
    /**
     * Create an invoice item with calculations
     */
    createInvoiceItem(productName, quantity, unitPrice, weight) {
        const totalPrice = this.calculateItemTotal(unitPrice, quantity);
        return {
            productName,
            weight: weight || '',
            quantity,
            unitPrice,
            totalPrice,
        };
    }
    /**
     * Calculate invoice totals (no GST since already included in prices)
     */
    calculateInvoiceTotals(items) {
        const totalAmount = this.calculateSubtotal(items);
        return {
            subtotal: totalAmount,
            cgstRate: 0,
            sgstRate: 0,
            cgstAmount: 0,
            sgstAmount: 0,
            totalGstRate: 0,
            totalAmount,
        };
    }
    /**
     * Create a complete invoice with all calculations
     */
    createCompleteInvoice(customerInfo, itemsData) {
        // Generate invoice number
        const invoiceNumber = this.generateInvoiceNumber();
        // Create invoice items with calculations
        const invoiceItems = itemsData.map((itemData) => this.createInvoiceItem(itemData.productName, itemData.quantity, itemData.unitPrice, itemData.weight));
        // Calculate totals
        const totals = this.calculateInvoiceTotals(invoiceItems);
        // Get current date and time
        const now = new Date();
        const date = now.toISOString().split('T')[0];
        const time = now.toTimeString().split(' ')[0];
        // Create complete invoice data
        const invoice = {
            invoiceNumber,
            customerName: customerInfo.name,
            customerPhone: customerInfo.phone || '',
            customerAddress: customerInfo.address || '',
            date,
            time,
            items: invoiceItems,
            subtotal: totals.subtotal,
            cgstAmount: totals.cgstAmount,
            sgstAmount: totals.sgstAmount,
            totalAmount: totals.totalAmount,
        };
        return invoice;
    }
}
exports.default = new InvoiceCalculator();
//# sourceMappingURL=invoiceCalculator.js.map