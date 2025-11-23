import mongoose, { Document } from 'mongoose';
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
declare const _default: mongoose.Model<IInvoice, {}, {}, {}, mongoose.Document<unknown, {}, IInvoice, {}, {}> & IInvoice & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default _default;
//# sourceMappingURL=Invoice.d.ts.map