const { body, validationResult } = require('express-validator');
const {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getDeletedProducts,
  restoreProduct,
} = require('../models/productModel');

// Validation middleware for product
const validateProduct = [
  body('itemName')
    .trim()
    .notEmpty().withMessage('Product name is required'),
  body('description')
    .trim()
    .notEmpty().withMessage('Product description is required'),
  body('inStock')
    .notEmpty().withMessage('In Stock status is required'),
];

// Helper function to handle validation errors
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      message: 'Validation failed',
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }
  next();
};

// GET /api/products (supports pagination: ?page=1&limit=10&search=...)
const listProducts = async (req, res) => {
  try {
    const search = req.query.search || '';
    const page = Number.parseInt(req.query.page, 10) || 1;
    const limit = Number.parseInt(req.query.limit, 10) || 10;

    const result = await getAllProducts(search, page, limit);

    const total = result.total || 0;
    const totalPages = Math.max(1, Math.ceil(total / limit));

    res.json({
      products: result.products,
      page,
      totalPages,
      total,
    });
  } catch (err) {
    console.error('Error fetching products', err);
    res.status(500).json({ message: 'Failed to fetch products' });
  }
};

// POST /api/products
const addProduct = async (req, res) => {
  try {
    const { itemName, description, inStock } = req.body;

    const product = await createProduct({
      itemName: itemName.trim(),
      description: description.trim(),
      inStock: Boolean(inStock),
    });

    res.status(201).json(product);
  } catch (err) {
    console.error('Error creating product', err);
    res.status(500).json({ message: 'Failed to create product' });
  }
};

// PUT /api/products/:id
const editProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const existing = await getProductById(id);

    if (!existing) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const { itemName, description, inStock } = req.body;

    const updated = await updateProduct(id, {
      itemName: itemName.trim(),
      description: description.trim(),
      inStock: Boolean(inStock),
    });

    if (!updated) {
      return res.status(404).json({ message: 'Product not found' });
    }

    res.json(updated);
  } catch (err) {
    console.error('Error updating product', err);
    res.status(500).json({ message: 'Failed to update product' });
  }
};

// DELETE /api/products/:id (Soft Delete)
const removeProduct = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user?.id; // Get user ID from JWT token (set by authMiddleware)

    console.log(`📍 DELETE request received for product ID: ${id}`);
    console.log(`👤 User ID from JWT: ${userId}`);

    const existing = await getProductById(id);

    if (!existing) {
      console.log(`❌ Product ID ${id} not found`);
      return res.status(404).json({ message: 'Product not found' });
    }

    console.log(`📘 Calling deleteProduct function...`);
    const deleted = await deleteProduct(id, userId);
    
    if (deleted) {
      console.log(`✅ Product ID ${id} soft deleted successfully`);
      res.json({ message: 'Product deleted successfully' });
    } else {
      console.log(`❌ Failed to delete product ID ${id}`);
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (err) {
    console.error('❌ Error deleting product:', err);
    res.status(500).json({ message: 'Failed to delete product' });
  }
};

// GET /api/products/deleted (Get all soft-deleted products)
const listDeletedProducts = async (req, res) => {
  try {
    const products = await getDeletedProducts();
    res.json(products);
  } catch (err) {
    console.error('Error fetching deleted products', err);
    res.status(500).json({ message: 'Failed to fetch deleted products' });
  }
};

// POST /api/products/:id/restore (Restore a soft-deleted product)
const restoreProductById = async (req, res) => {
  try {
    const { id } = req.params;
    const restored = await restoreProduct(id);
    
    if (restored) {
      res.json({ message: 'Product restored successfully', product: restored });
    } else {
      res.status(404).json({ message: 'Deleted product not found' });
    }
  } catch (err) {
    console.error('Error restoring product', err);
    res.status(500).json({ message: 'Failed to restore product' });
  }
};

module.exports = {
  listProducts,
  addProduct,
  editProduct,
  removeProduct,
  listDeletedProducts,
  restoreProductById,
  validateProduct,
  handleValidationErrors,
};
