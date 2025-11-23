"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
// PDF Generator Service
const pdfkit_1 = __importDefault(require("pdfkit"));
const config_1 = __importDefault(require("../config/config"));
class PdfGenerator {
    constructor() {
        this.companyInfo = {
            name: config_1.default.company.name,
            address: config_1.default.company.address,
            phone: config_1.default.company.phone,
            email: config_1.default.company.email,
            gstin: config_1.default.company.gstin,
        };
    }
    /**
     * Generate invoice PDF and return the document stream
     */
    generateInvoicePDF(invoice) {
        const doc = new pdfkit_1.default({ size: 'A4', margin: 50 });
        // Company Header
        this.addCompanyHeader(doc);
        // Invoice Title and Details
        this.addInvoiceHeader(doc, invoice);
        // Customer Information
        this.addCustomerSection(doc, invoice);
        // Items Table
        this.addItemsTable(doc, invoice);
        // Totals Section
        this.addTotalsSection(doc, invoice);
        // Footer
        this.addFooter(doc);
        doc.end();
        return doc;
    }
    addCompanyHeader(doc) {
        // Company Name
        doc
            .fontSize(22)
            .fillColor('#2E3440')
            .font('Helvetica-Bold')
            .text(this.companyInfo.name, 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(0.5);
        // Company Address - with wrapping
        doc
            .fontSize(9)
            .fillColor('#CA6826')
            .font('Helvetica')
            .text(this.companyInfo.address, 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(0.3);
        // Phone and Email on separate lines for better readability
        doc.text(`Phone: ${this.companyInfo.phone}`, 50, doc.y, { align: 'center', width: 495 });
        doc.text(`Email: ${this.companyInfo.email}`, 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(0.2);
        doc.text(`GSTIN: ${this.companyInfo.gstin}`, 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(0.8);
        // Separator line
        doc
            .strokeColor('#D8DEE9')
            .lineWidth(1)
            .moveTo(50, doc.y)
            .lineTo(545, doc.y)
            .stroke();
        doc.moveDown(0.8);
    }
    addInvoiceHeader(doc, invoice) {
        // Invoice Title
        doc
            .fontSize(16)
            .fillColor('#CA6826')
            .font('Helvetica-Bold')
            .text('INVOICE', 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(1);
        // Invoice Details - left aligned
        doc
            .fontSize(10)
            .fillColor('#2E3440')
            .font('Helvetica-Bold');
        const currentY = doc.y;
        doc.text('Invoice Number:', 50, currentY);
        doc.font('Helvetica').text(invoice.invoiceNumber, 160, currentY);
        doc.font('Helvetica-Bold').text('Date:', 50, currentY + 18);
        doc.font('Helvetica').text(invoice.date, 160, currentY + 18);
        doc.moveDown(2.5);
    }
    addCustomerSection(doc, invoice) {
        doc
            .fontSize(12)
            .fillColor('#CA6826')
            .font('Helvetica-Bold')
            .text('Bill To:');
        doc.moveDown(0.3);
        doc
            .fontSize(10)
            .fillColor('#2E3440')
            .font('Helvetica-Bold')
            .text(invoice.customerName);
        if (invoice.customerAddress) {
            doc
                .font('Helvetica')
                .text(invoice.customerAddress);
        }
        if (invoice.customerPhone) {
            doc.text(`Phone: ${invoice.customerPhone}`);
        }
        doc.moveDown(1);
    }
    addItemsTable(doc, invoice) {
        const tableTop = doc.y;
        const colWidths = [35, 250, 55, 75, 80];
        const colPositions = [50, 85, 335, 390, 465];
        const headerHeight = 28;
        const rowPadding = 7;
        // Table Header
        doc
            .fontSize(9)
            .fillColor('#FFFFFF')
            .font('Helvetica-Bold');
        // Header background
        doc
            .rect(50, tableTop, 495, headerHeight)
            .fillColor('#5E81AC')
            .fill();
        // Header text
        doc.fillColor('#FFFFFF');
        doc.text('S.No', colPositions[0], tableTop + 9, { width: colWidths[0], align: 'center' });
        doc.text('Product Name', colPositions[1], tableTop + 9, { width: colWidths[1], align: 'left' });
        doc.text('Qty', colPositions[2], tableTop + 9, { width: colWidths[2], align: 'center' });
        doc.text('Price (₹)', colPositions[3], tableTop + 9, { width: colWidths[3], align: 'right' });
        doc.text('Total (₹)', colPositions[4], tableTop + 9, { width: colWidths[4], align: 'right' });
        // Table Rows
        let yPosition = tableTop + headerHeight;
        doc.fontSize(9).font('Helvetica');
        invoice.items.forEach((item, index) => {
            // Calculate row height based on product name length
            const productNameLines = Math.ceil(item.productName.length / 40);
            const rowHeight = Math.max(24, productNameLines * 14);
            // Check if we need a new page
            if (yPosition + rowHeight > 720) {
                doc.addPage({ size: 'A4', margin: 50 });
                yPosition = 50;
            }
            const bgColor = index % 2 === 0 ? '#FFFFFF' : '#F8F9FA';
            // Row background
            doc.rect(50, yPosition, 495, rowHeight).fillColor(bgColor).fill();
            doc.fillColor('#2E3440');
            doc.text(String(index + 1), colPositions[0], yPosition + rowPadding, { width: colWidths[0], align: 'center' });
            doc.text(item.productName, colPositions[1], yPosition + rowPadding, { width: colWidths[1], align: 'left', lineBreak: true });
            doc.text(String(item.quantity), colPositions[2], yPosition + rowPadding, { width: colWidths[2], align: 'center' });
            doc.text(`₹${item.unitPrice.toFixed(2)}`, colPositions[3], yPosition + rowPadding, { width: colWidths[3], align: 'right' });
            doc.text(`₹${item.totalPrice.toFixed(2)}`, colPositions[4], yPosition + rowPadding, { width: colWidths[4], align: 'right' });
            yPosition += rowHeight;
        });
        // Table Border - medium border
        doc.lineWidth(1).rect(50, tableTop, 495, yPosition - tableTop).stroke('#5E81AC');
        doc.y = yPosition + 12;
    }
    addTotalsSection(doc, invoice) {
        const xPosition = 335;
        const labelWidth = 120;
        const valueWidth = 90;
        // Check if we need space for totals, if not add new page
        if (doc.y > 680) {
            doc.addPage({ size: 'A4', margin: 50 });
        }
        doc.moveDown(0.5);
        doc.fontSize(10).fillColor('#2E3440').font('Helvetica');
        const startY = doc.y;
        doc.text('Subtotal:', xPosition + 10, startY, { width: labelWidth, align: 'right' });
        doc.text(`₹${invoice.subtotal.toFixed(2)}`, xPosition + labelWidth + 10, startY, { width: valueWidth, align: 'right' });
        doc.moveDown(0.8);
        // Total row with bold styling
        doc.fontSize(12).font('Helvetica-Bold').fillColor('#5E81AC');
        const totalY = doc.y;
        doc
            .strokeColor('#5E81AC')
            .lineWidth(1.5)
            .moveTo(xPosition + 10, totalY - 5)
            .lineTo(xPosition + labelWidth + valueWidth + 10, totalY - 5)
            .stroke();
        doc.text('Total Amount:', xPosition + 10, totalY, { width: labelWidth, align: 'right' });
        doc.text(`₹${invoice.totalAmount.toFixed(2)}`, xPosition + labelWidth + 10, totalY, { width: valueWidth, align: 'right' });
        doc.moveDown(2);
    }
    addFooter(doc) {
        // Ensure footer fits on current page
        if (doc.y > 700) {
            doc.addPage({ size: 'A4', margin: 50 });
        }
        doc.moveDown(1.5);
        doc
            .fontSize(11)
            .fillColor('#5E81AC')
            .font('Helvetica-Bold')
            .text('Thank you for your business!', 50, doc.y, { align: 'center', width: 495 });
        doc.moveDown(0.6);
        doc
            .fontSize(7)
            .fillColor('#4C566A')
            .font('Helvetica')
            .text('Terms & Conditions: Payment is due within 30 days. Late payments may incur additional charges.', 50, doc.y, { align: 'center', width: 495 });
    }
}
exports.default = new PdfGenerator();
//# sourceMappingURL=pdfGenerator.js.map