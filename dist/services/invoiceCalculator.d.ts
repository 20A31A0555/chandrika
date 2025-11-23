export interface InvoiceItem {
    productName: string;
    weight?: string;
    quantity: number;
    unitPrice: number;
    totalPrice: number;
}
export interface CustomerInfo {
    name: string;
    phone?: string;
    address?: string;
}
export interface InvoiceTotals {
    subtotal: number;
    cgstRate: number;
    sgstRate: number;
    cgstAmount: number;
    sgstAmount: number;
    totalGstRate: number;
    totalAmount: number;
}
export interface CompleteInvoice {
    invoiceNumber: string;
    customerName: string;
    customerPhone?: string;
    customerAddress?: string;
    date: string;
    time: string;
    items: InvoiceItem[];
    subtotal: number;
    cgstAmount: number;
    sgstAmount: number;
    totalAmount: number;
}
declare class InvoiceCalculator {
    /**
     * Generate unique invoice number
     */
    generateInvoiceNumber(): string;
    /**
     * Calculate total for a single item
     */
    calculateItemTotal(unitPrice: number, quantity: number): number;
    /**
     * Calculate subtotal from all items
     */
    calculateSubtotal(items: InvoiceItem[]): number;
    /**
     * Calculate final total amount (no additional GST since already included in prices)
     */
    calculateTotalAmount(subtotal: number): number;
    /**
     * Create an invoice item with calculations
     */
    createInvoiceItem(productName: string, quantity: number, unitPrice: number, weight?: string): InvoiceItem;
    /**
     * Calculate invoice totals (no GST since already included in prices)
     */
    calculateInvoiceTotals(items: InvoiceItem[]): InvoiceTotals;
    /**
     * Create a complete invoice with all calculations
     */
    createCompleteInvoice(customerInfo: CustomerInfo, itemsData: Array<{
        productName: string;
        quantity: number;
        unitPrice: number;
        weight?: string;
    }>): CompleteInvoice;
}
declare const _default: InvoiceCalculator;
export default _default;
//# sourceMappingURL=invoiceCalculator.d.ts.map