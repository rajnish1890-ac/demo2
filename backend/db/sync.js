const sequelize = require('./sequelize');
const User = require('../models/User');
const Product = require('../models/Product');

// Sync all models with database (creates tables if they don't exist)
const syncDatabase = async () => {
  try {
    // Use alter: false for safety - manually add columns if needed
    await sequelize.sync({ alter: false });
    console.log('✅ Database tables synced successfully.');
    
    // Manually add columns to existing products table if they don't exist
    try {
      await sequelize.query(`
        ALTER TABLE products 
        ADD COLUMN IF NOT EXISTS "deletedAt" TIMESTAMP WITH TIME ZONE DEFAULT NULL,
        ADD COLUMN IF NOT EXISTS "deletedBy" INTEGER DEFAULT NULL;
      `);
      console.log('✅ Soft delete columns added to products table.');
    } catch (alterError) {
      console.log('ℹ️  Soft delete columns may already exist or schema is up to date.');
      // Log the actual error for debugging purposes
      console.debug('Debug - Alter error details:', alterError.message);
    }
    // Drop legacy srNo column if it exists (no longer needed)
    try {
      await sequelize.query(`ALTER TABLE products DROP COLUMN IF EXISTS "srNo";`);
      console.log('✅ Dropped legacy "srNo" column from products table if present.');
    } catch (dropError) {
      console.warn('⚠️ Warning: Could not drop srNo column (may not exist):', dropError.message);
      // Continue execution as this is not a critical error
    }
  } catch (error) {
    console.error('❌ Error syncing database:', error);
  }
};

module.exports = syncDatabase;
