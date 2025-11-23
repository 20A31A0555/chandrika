// Invoice Model
import mongoose, { Schema, Document } from 'mongoose';

export interface IInvoiceItem {
  productName: string;
  weight?: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface IInvoice extends Document {
  invoiceNumber: string;
  customerName: string;
  customerPhone?: string;
  customerAddress?: string;
  items: IInvoiceItem[];
  subtotal: number;
  cgstAmount: number;
  sgstAmount: number;
  totalAmount: number;
  createdAt: Date;
}

const InvoiceItemSchema: Schema = new Schema(
  {
    productName: {
      type: String,
      required: true,
    },
    weight: {
      type: String,
      default: '',
    },
    quantity: {
      type: Number,
      required: true,
      min: [1, 'Quantity must be at least 1'],
    },
    unitPrice: {
      type: Number,
      required: true,
      min: [0.01, 'Unit price must be greater than 0'],
    },
    totalPrice: {
      type: Number,
      required: true,
      min: [0.01, 'Total price must be greater than 0'],
    },
  },
  { _id: false }
);

const InvoiceSchema: Schema = new Schema(
  {
    invoiceNumber: {
      type: String,
      required: true,
      trim: true,
    },
    customerName: {
      type: String,
      required: [true, 'Customer name is required'],
      trim: true,
    },
    customerPhone: {
      type: String,
      trim: true,
    },
    customerAddress: {
      type: String,
      trim: true,
    },
    items: {
      type: [InvoiceItemSchema],
      required: true,
      validate: {
        validator: function (items: IInvoiceItem[]) {
          return items && items.length > 0;
        },
        message: 'Invoice must have at least one item',
      },
    },
    subtotal: {
      type: Number,
      required: true,
      min: [0, 'Subtotal cannot be negative'],
    },
    cgstAmount: {
      type: Number,
      default: 0,
      min: [0, 'CGST amount cannot be negative'],
    },
    sgstAmount: {
      type: Number,
      default: 0,
      min: [0, 'SGST amount cannot be negative'],
    },
    totalAmount: {
      type: Number,
      required: true,
      min: [0.01, 'Total amount must be greater than 0'],
    },
  },
  {
    timestamps: { createdAt: true, updatedAt: false },
  }
);

// Create index for efficient searching
InvoiceSchema.index({ invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ customerName: 1 });
InvoiceSchema.index({ createdAt: -1 });

export default mongoose.model<IInvoice>('Invoice', InvoiceSchema);
