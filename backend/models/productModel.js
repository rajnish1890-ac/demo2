const { Op } = require('sequelize');
const Product = require('./Product');

const getAllProducts = async (search, page = 1, limit = 10) => {
  const where = {
    deletedAt: null, // Only get non-deleted products
  };

  if (search) {
    // Search across itemName and description
    where[Op.or] = [
      { itemName: { [Op.iLike]: `%${search}%` } },
      { description: { [Op.iLike]: `%${search}%` } },
    ];
  }

  const offset = Math.max(0, (Number(page) - 1)) * Number(limit);

  const { rows, count } = await Product.findAndCountAll({
    where,
    order: [['id', 'ASC']],
    limit: Number(limit),
    offset,
  });

  return {
    products: rows.map((product) => product.toJSON()),
    total: count,
  };
};

const getProductById = async (id) => {
  const product = await Product.findOne({
    where: {
      id,
      deletedAt: null, // Only get non-deleted products
    },
  });
  return product ? product.toJSON() : null;
};

const createProduct = async ({ itemName, description, inStock }) => {
  const product = await Product.create({
    itemName: itemName.trim(),
    description: description.trim(),
    inStock: Boolean(inStock),
  });
  return product.toJSON();
};

const updateProduct = async (id, { itemName, description, inStock }) => {
  const product = await Product.findByPk(id);
  if (!product) {
    return null;
  }

  await product.update({
    itemName: itemName.trim(),
    description: description.trim(),
    inStock: Boolean(inStock),
  });

  return product.toJSON();
};

const deleteProduct = async (id, userId) => {
  console.log(`🗑️  Soft delete called for product ID: ${id}, User ID: ${userId}`);
  
  const product = await Product.findOne({
    where: {
      id,
      deletedAt: null, // Only soft delete non-deleted products
    },
  });

  if (product) {
    console.log(`✅ Product found, performing soft delete...`);
    // Set deletedBy first, then call destroy() so Sequelize sets deletedAt (paranoid mode)
    try {
      if (userId) {
        await product.update({ deletedBy: userId });
      }
      await product.destroy(); // This will set deletedAt automatically because paranoid: true
      console.log(`✅ Soft delete completed via destroy(). deletedBy:`, userId || null);
    } catch (err) {
      console.error('❌ Error during soft delete destroy/update:', err);
      return false;
    }
    return true;
  }
  console.log(`❌ Product not found or already deleted`);
  return false;
};

// Optional: Get all deleted products (for admin/restore functionality)
const getDeletedProducts = async () => {
  const products = await Product.findAll({
    where: {
      deletedAt: {
        [Op.ne]: null, // Get only deleted products
      },
    },
    order: [['deletedAt', 'DESC']],
  });
  return products.map((product) => product.toJSON());
};

// Optional: Restore a soft-deleted product
const restoreProduct = async (id) => {
  const product = await Product.findOne({
    where: {
      id,
      deletedAt: {
        [Op.ne]: null, // Only restore deleted products
      },
    },
  });

  if (product) {
    await product.update({
      deletedAt: null,
      deletedBy: null,
    });
    return product.toJSON();
  }
  return null;
};

module.exports = {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  getDeletedProducts,
  restoreProduct,
};
