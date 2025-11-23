// Product Model
import mongoose, { Schema, Document } from 'mongoose';

export interface IProduct extends Document {
  productName: string;
  weight?: string;
  fullProductName: string;
  quantity: number;
  damagedQuantity: number;
  costPrice: number;
  sellingPrice: number;
  createdAt: Date;
  updatedAt: Date;
}

const ProductSchema: Schema = new Schema(
  {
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
  },
  {
    timestamps: true,
  }
);

// Create index for efficient searching
ProductSchema.index({ productName: 1, weight: 1 });
ProductSchema.index({ fullProductName: 1 }, { unique: true });

// Pre-save hook to create fullProductName
ProductSchema.pre('save', function (next) {
  const product = this as any;
  if (product.weight && product.weight.trim()) {
    product.fullProductName = `${product.productName} (${product.weight})`;
  } else {
    product.fullProductName = product.productName;
  }
  next();
});

export default mongoose.model<IProduct>('Product', ProductSchema);
