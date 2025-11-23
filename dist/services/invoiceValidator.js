"use strict";
// Invoice Validator Service
Object.defineProperty(exports, "__esModule", { value: true });
class InvoiceValidator {
    /**
     * Validate customer information
     */
    validateCustomerInfo(customerInfo) {
        const errors = [];
        if (!customerInfo.name || !customerInfo.name.trim()) {
            errors.push('Customer name is required');
        }
        if (customerInfo.phone && !/^\d+$/.test(customerInfo.phone.trim())) {
            errors.push('Phone number should contain only digits');
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    /**
     * Validate invoice items
     */
    validateInvoiceItems(itemsData) {
        const errors = [];
        if (!itemsData || itemsData.length === 0) {
            errors.push('At least one item is required');
            return { isValid: false, errors };
        }
        itemsData.forEach((item, index) => {
            const itemNumber = index + 1;
            if (!item.productName || !item.productName.trim()) {
                errors.push(`Item ${itemNumber}: Product name is required`);
            }
            if (typeof item.quantity !== 'number' || isNaN(item.quantity)) {
                errors.push(`Item ${itemNumber}: Invalid quantity`);
            }
            else if (item.quantity <= 0) {
                errors.push(`Item ${itemNumber}: Quantity must be greater than 0`);
            }
            if (typeof item.unitPrice !== 'number' || isNaN(item.unitPrice)) {
                errors.push(`Item ${itemNumber}: Invalid unit price`);
            }
            else if (item.unitPrice <= 0) {
                errors.push(`Item ${itemNumber}: Unit price must be greater than 0`);
            }
        });
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
    /**
     * Validate product data
     */
    validateProductData(data) {
        const errors = [];
        if (!data.productName || !data.productName.trim()) {
            errors.push('Product name is required');
        }
        if (typeof data.quantity !== 'number' || isNaN(data.quantity)) {
            errors.push('Invalid quantity');
        }
        else if (data.quantity < 0) {
            errors.push('Quantity cannot be negative');
        }
        if (typeof data.sellingPrice !== 'number' || isNaN(data.sellingPrice)) {
            errors.push('Invalid selling price');
        }
        else if (data.sellingPrice <= 0) {
            errors.push('Selling price must be greater than 0');
        }
        if (data.costPrice !== undefined) {
            if (typeof data.costPrice !== 'number' || isNaN(data.costPrice)) {
                errors.push('Invalid cost price');
            }
            else if (data.costPrice < 0) {
                errors.push('Cost price cannot be negative');
            }
        }
        return {
            isValid: errors.length === 0,
            errors,
        };
    }
}
exports.default = new InvoiceValidator();
//# sourceMappingURL=invoiceValidator.js.map