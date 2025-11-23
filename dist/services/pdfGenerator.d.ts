import { CompleteInvoice } from './invoiceCalculator';
declare class PdfGenerator {
    private companyInfo;
    constructor();
    /**
     * Generate invoice PDF and return the document stream
     */
    generateInvoicePDF(invoice: CompleteInvoice): PDFKit.PDFDocument;
    private addCompanyHeader;
    private addInvoiceHeader;
    private addCustomerSection;
    private addItemsTable;
    private addTotalsSection;
    private addFooter;
}
declare const _default: PdfGenerator;
export default _default;
//# sourceMappingURL=pdfGenerator.d.ts.map