// Invoice Calculator Service
import { v4 as uuidv4 } from 'uuid';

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

class InvoiceCalculator {
  /**
   * Generate unique invoice number
   */
  generateInvoiceNumber(): string {
    const timestamp = new Date().toISOString().replace(/[-:T.]/g, '').slice(0, 14);
    const uniqueId = uuidv4().slice(0, 6).toUpperCase();
    return `INV-${timestamp}-${uniqueId}`;
  }

  /**
   * Calculate total for a single item
   */
  calculateItemTotal(unitPrice: number, quantity: number): number {
    return Math.round(unitPrice * quantity * 100) / 100;
  }

  /**
   * Calculate subtotal from all items
   */
  calculateSubtotal(items: InvoiceItem[]): number {
    const total = items.reduce((sum, item) => sum + item.totalPrice, 0);
    return Math.round(total * 100) / 100;
  }

  /**
   * Calculate final total amount (no additional GST since already included in prices)
   */
  calculateTotalAmount(subtotal: number): number {
    return Math.round(subtotal * 100) / 100;
  }

  /**
   * Create an invoice item with calculations
   */
  createInvoiceItem(
    productName: string,
    quantity: number,
    unitPrice: number,
    weight?: string
  ): InvoiceItem {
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
  calculateInvoiceTotals(items: InvoiceItem[]): InvoiceTotals {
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
  createCompleteInvoice(
    customerInfo: CustomerInfo,
    itemsData: Array<{
      productName: string;
      quantity: number;
      unitPrice: number;
      weight?: string;
    }>
  ): CompleteInvoice {
    // Generate invoice number
    const invoiceNumber = this.generateInvoiceNumber();

    // Create invoice items with calculations
    const invoiceItems: InvoiceItem[] = itemsData.map((itemData) =>
      this.createInvoiceItem(
        itemData.productName,
        itemData.quantity,
        itemData.unitPrice,
        itemData.weight
      )
    );

    // Calculate totals
    const totals = this.calculateInvoiceTotals(invoiceItems);

    // Get current date and time
    const now = new Date();
    const date = now.toISOString().split('T')[0];
    const time = now.toTimeString().split(' ')[0];

    // Create complete invoice data
    const invoice: CompleteInvoice = {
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

export default new InvoiceCalculator();
