// Products Routes - Complete implementation
import { Router, Request, Response } from 'express';
import Product from '../models/Product';
import { authMiddleware } from '../middleware/auth';
import invoiceValidator from '../services/invoiceValidator';

const router = Router();

// All routes require authentication
router.use(authMiddleware);

// GET all products
router.get('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await Product.find().sort({ productName: 1, weight: 1 });
    
    const productsData = products.map(p => ({
      id: p._id,
      product_name: p.productName,
      weight: p.weight,
      full_product_name: p.fullProductName,
      quantity: p.quantity,
      damaged_quantity: p.damagedQuantity,
      cost_price: p.costPrice,
      selling_price: p.sellingPrice,
      created_at: p.createdAt,
      updated_at: p.updatedAt,
    }));

    res.json({ success: true, products: productsData });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET damaged products report (must be before /:fullProductName)
router.get('/damaged-report', async (req: Request, res: Response): Promise<void> => {
  try {
    const damagedProducts = await Product.find({ damagedQuantity: { $gt: 0 } })
      .sort({ damagedQuantity: -1, productName: 1 });

    console.log('Damaged products found:', damagedProducts.length);
    
    const report = damagedProducts.map(p => ({
      product_name: p.productName,
      weight: p.weight,
      full_product_name: p.fullProductName,
      available_quantity: p.quantity,
      damaged_quantity: p.damagedQuantity,
      cost_price: p.costPrice,
      selling_price: p.sellingPrice,
      total_value_lost: p.damagedQuantity * p.costPrice,
      updated_at: p.updatedAt,
    }));

    console.log('Damaged report data:', report);
    res.json({ success: true, data: report });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET export products to CSV (must be before /:fullProductName)
router.get('/export', async (req: Request, res: Response): Promise<void> => {
  try {
    const products = await Product.find().sort({ productName: 1 });

    let csv = 'Product Name,Quantity,Selling Price (₹),Status,Last Updated\n';

    products.forEach(product => {
      let status = 'In Stock';
      if (product.quantity === 0) status = 'Out of Stock';
      else if (product.quantity <= 10) status = 'Low Stock';

      const updatedAt = product.updatedAt.toISOString().split('T')[0];

      csv += `"${product.fullProductName}",${product.quantity},₹${product.sellingPrice.toFixed(2)},${status},${updatedAt}\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename=stock_report_${Date.now()}.csv`);
    res.send(csv);
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// GET specific product (must be last)
router.get('/:fullProductName', async (req: Request, res: Response): Promise<void> => {
  try {
    const product = await Product.findOne({ fullProductName: req.params.fullProductName });
    
    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found' });
      return;
    }

    res.json({
      success: true,
      product: {
        id: product._id,
        product_name: product.productName,
        weight: product.weight,
        full_product_name: product.fullProductName,
        quantity: product.quantity,
        damaged_quantity: product.damagedQuantity,
        cost_price: product.costPrice,
        selling_price: product.sellingPrice,
      },
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// POST add new product
router.post('/', async (req: Request, res: Response): Promise<void> => {
  try {
    const { product_name, weight, quantity, cost_price, selling_price } = req.body;

    const validation = invoiceValidator.validateProductData({
      productName: product_name,
      quantity: Number(quantity),
      sellingPrice: Number(selling_price),
      costPrice: cost_price ? Number(cost_price) : 0,
    });

    if (!validation.isValid) {
      res.status(400).json({ success: false, error: validation.errors.join('; ') });
      return;
    }

    const product = new Product({
      productName: product_name,
      weight: weight || '',
      quantity: Number(quantity),
      costPrice: cost_price ? Number(cost_price) : 0,
      sellingPrice: Number(selling_price),
    });

    await product.save();

    res.json({ success: true, message: 'Product added successfully!' });
  } catch (error: any) {
    if (error.code === 11000) {
      res.status(400).json({ success: false, error: 'Product already exists!' });
    } else {
      res.status(500).json({ success: false, error: error.message });
    }
  }
});

// PUT update stock quantity
router.put('/stock', async (req: Request, res: Response): Promise<void> => {
  try {
    const { full_product_name, quantity } = req.body;

    if (!full_product_name) {
      res.status(400).json({ success: false, error: 'Product name is required' });
      return;
    }

    const newQuantity = Number(quantity);
    if (isNaN(newQuantity) || newQuantity < 0) {
      res.status(400).json({ success: false, error: 'Invalid quantity' });
      return;
    }

    const product = await Product.findOneAndUpdate(
      { fullProductName: full_product_name },
      { quantity: newQuantity, updatedAt: new Date() },
      { new: true }
    );

    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found!' });
      return;
    }

    res.json({ success: true, message: 'Product quantity updated successfully!' });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT mark as damaged
router.put('/damaged', async (req: Request, res: Response): Promise<void> => {
  try {
    const { full_product_name, damaged_quantity } = req.body;

    const damagedQty = Number(damaged_quantity);
    if (isNaN(damagedQty) || damagedQty <= 0) {
      res.status(400).json({ success: false, error: 'Invalid damaged quantity' });
      return;
    }

    const product = await Product.findOne({ fullProductName: full_product_name });

    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found!' });
      return;
    }

    if (product.quantity < damagedQty) {
      res.status(400).json({ success: false, error: 'Not enough stock to mark as damaged!' });
      return;
    }

    product.quantity -= damagedQty;
    product.damagedQuantity += damagedQty;
    await product.save();

    res.json({
      success: true,
      message: `Marked ${damagedQty} units as damaged. Available: ${product.quantity}, Damaged: ${product.damagedQuantity}`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

// PUT restore damaged
router.put('/restore', async (req: Request, res: Response): Promise<void> => {
  try {
    const { full_product_name, restore_quantity } = req.body;

    const restoreQty = Number(restore_quantity);
    if (isNaN(restoreQty) || restoreQty <= 0) {
      res.status(400).json({ success: false, error: 'Invalid restore quantity' });
      return;
    }

    const product = await Product.findOne({ fullProductName: full_product_name });

    if (!product) {
      res.status(404).json({ success: false, error: 'Product not found!' });
      return;
    }

    if (product.damagedQuantity < restoreQty) {
      res.status(400).json({ success: false, error: 'Not enough damaged stock to restore!' });
      return;
    }

    product.quantity += restoreQty;
    product.damagedQuantity -= restoreQty;
    await product.save();

    res.json({
      success: true,
      message: `Restored ${restoreQty} units from damaged. Available: ${product.quantity}, Damaged: ${product.damagedQuantity}`,
    });
  } catch (error: any) {
    res.status(500).json({ success: false, error: error.message });
  }
});

export default router;
