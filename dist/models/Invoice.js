"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
// Invoice Model
const mongoose_1 = __importStar(require("mongoose"));
const InvoiceItemSchema = new mongoose_1.Schema({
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
}, { _id: false });
const InvoiceSchema = new mongoose_1.Schema({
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
            validator: function (items) {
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
}, {
    timestamps: { createdAt: true, updatedAt: false },
});
// Create index for efficient searching
InvoiceSchema.index({ invoiceNumber: 1 }, { unique: true });
InvoiceSchema.index({ customerName: 1 });
InvoiceSchema.index({ createdAt: -1 });
exports.default = mongoose_1.default.model('Invoice', InvoiceSchema);
//# sourceMappingURL=Invoice.js.map