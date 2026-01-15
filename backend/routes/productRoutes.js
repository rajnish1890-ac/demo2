const express = require('express');
const router = express.Router();
const verifyToken = require('../middleware/authMiddleware');
const {
  listProducts,
  addProduct,
  editProduct,
  removeProduct,
  listDeletedProducts,
  restoreProductById,
  validateProduct,
  handleValidationErrors,
} = require('../controllers/productController');

// All product routes are protected
router.get('/', verifyToken, listProducts);
router.get('/deleted', verifyToken, listDeletedProducts); // Get deleted products
router.post('/', verifyToken, validateProduct, handleValidationErrors, addProduct);
router.post('/:id/restore', verifyToken, restoreProductById); // Restore deleted product
router.put('/:id', verifyToken, validateProduct, handleValidationErrors, editProduct);
router.delete('/:id', verifyToken, removeProduct); // Soft delete

module.exports = router;
