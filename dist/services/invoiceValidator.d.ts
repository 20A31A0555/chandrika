export interface ValidationResult {
    isValid: boolean;
    errors: string[];
}
export interface CustomerInfo {
    name: string;
    phone?: string;
    address?: string;
}
export interface InvoiceItemData {
    productName: string;
    quantity: number;
    unitPrice: number;
}
declare class InvoiceValidator {
    /**
     * Validate customer information
     */
    validateCustomerInfo(customerInfo: CustomerInfo): ValidationResult;
    /**
     * Validate invoice items
     */
    validateInvoiceItems(itemsData: InvoiceItemData[]): ValidationResult;
    /**
     * Validate product data
     */
    validateProductData(data: {
        productName: string;
        quantity: number;
        sellingPrice: number;
        costPrice?: number;
    }): ValidationResult;
}
declare const _default: InvoiceValidator;
export default _default;
//# sourceMappingURL=invoiceValidator.d.ts.map