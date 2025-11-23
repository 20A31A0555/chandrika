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
// Product Model
const mongoose_1 = __importStar(require("mongoose"));
const ProductSchema = new mongoose_1.Schema({
    productName: {
        type: String,
        required: [true, 'Product name is required'],
        trim: true,
    },
    weight: {
        type: String,
        trim: true,
        default: '',
    },
    fullProductName: {
        type: String,
        trim: true,
    },
    quantity: {
        type: Number,
        required: true,
        default: 0,
        min: [0, 'Quantity cannot be negative'],
    },
    damagedQuantity: {
        type: Number,
        default: 0,
        min: [0, 'Damaged quantity cannot be negative'],
    },
    costPrice: {
        type: Number,
        default: 0,
        min: [0, 'Cost price cannot be negative'],
    },
    sellingPrice: {
        type: Number,
        required: [true, 'Selling price is required'],
        min: [0.01, 'Selling price must be greater than 0'],
    },
}, {
    timestamps: true,
});
// Create index for efficient searching
ProductSchema.index({ productName: 1, weight: 1 });
ProductSchema.index({ fullProductName: 1 }, { unique: true });
// Pre-save hook to create fullProductName
ProductSchema.pre('save', function (next) {
    const product = this;
    if (product.weight && product.weight.trim()) {
        product.fullProductName = `${product.productName} (${product.weight})`;
    }
    else {
        product.fullProductName = product.productName;
    }
    next();
});
exports.default = mongoose_1.default.model('Product', ProductSchema);
//# sourceMappingURL=Product.js.map