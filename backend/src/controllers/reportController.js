const Product = require('../models/Product');
const Sale = require('../models/Sale');

// @desc    Get inventory summary report
// @route   GET /api/reports/inventory-summary
// @access  Public
const getInventorySummary = async (req, res) => {
  try {
    const totalProducts = await Product.countDocuments({ isActive: true });
    const lowStockProducts = await Product.countDocuments({
      isActive: true,
      $expr: { $lte: ['$quantity', '$lowStockThreshold'] },
    });
    
    const stockByCategory = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: '$category',
          totalProducts: { $sum: 1 },
          totalQuantity: { $sum: '$quantity' },
          totalValue: { $sum: { $multiply: ['$price', '$quantity'] } },
        },
      },
      { $sort: { totalValue: -1 } },
    ]);
    
    const totalStockValue = await Product.aggregate([
      { $match: { isActive: true } },
      {
        $group: {
          _id: null,
          value: { $sum: { $multiply: ['$price', '$quantity'] } },
          quantity: { $sum: '$quantity' },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalProducts,
        lowStockProducts,
        totalStockQuantity: totalStockValue[0]?.quantity || 0,
        totalStockValue: totalStockValue[0]?.value || 0,
        stockByCategory,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating inventory summary',
      error: error.message,
    });
  }
};

// @desc    Get sales summary report
// @route   GET /api/reports/sales-summary
// @access  Public
const getSalesSummary = async (req, res) => {
  try {
    const { startDate, endDate } = req.query;
    
    let dateFilter = {};
    if (startDate || endDate) {
      dateFilter.createdAt = {};
      if (startDate) dateFilter.createdAt.$gte = new Date(startDate);
      if (endDate) dateFilter.createdAt.$lte = new Date(endDate);
    }
    
    const totalSales = await Sale.countDocuments({
      ...dateFilter,
      status: 'Completed',
    });
    
    const salesData = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      {
        $group: {
          _id: null,
          totalRevenue: { $sum: '$totalAmount' },
          totalItemsSold: { $sum: '$totalItems' },
          averageOrderValue: { $avg: '$totalAmount' },
        },
      },
    ]);
    
    const topSellingProducts = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.product',
          productName: { $first: '$items.productName' },
          totalQuantitySold: { $sum: '$items.quantity' },
          totalRevenue: { $sum: '$items.subtotal' },
        },
      },
      { $sort: { totalQuantitySold: -1 } },
      { $limit: 10 },
    ]);
    
    const salesByPaymentMethod = await Sale.aggregate([
      { $match: { ...dateFilter, status: 'Completed' } },
      {
        $group: {
          _id: '$paymentMethod',
          count: { $sum: 1 },
          totalAmount: { $sum: '$totalAmount' },
        },
      },
    ]);
    
    res.status(200).json({
      success: true,
      data: {
        totalSales,
        totalRevenue: salesData[0]?.totalRevenue || 0,
        totalItemsSold: salesData[0]?.totalItemsSold || 0,
        averageOrderValue: salesData[0]?.averageOrderValue || 0,
        topSellingProducts,
        salesByPaymentMethod,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating sales summary',
      error: error.message,
    });
  }
};

// @desc    Get product-wise stock report
// @route   GET /api/reports/product-stock
// @access  Public
const getProductStockReport = async (req, res) => {
  try {
    const { category, lowStock } = req.query;
    
    let query = { isActive: true };
    if (category) query.category = category;
    if (lowStock === 'true') {
      query.$expr = { $lte: ['$quantity', '$lowStockThreshold'] };
    }
    
    const products = await Product.find(query)
      .select('name category sku quantity price lowStockThreshold')
      .sort({ quantity: 1 });
    
    const report = products.map((product) => ({
      id: product._id,
      name: product.name,
      category: product.category,
      sku: product.sku,
      quantity: product.quantity,
      price: product.price,
      stockValue: product.quantity * product.price,
      lowStockThreshold: product.lowStockThreshold,
      isLowStock: product.quantity <= product.lowStockThreshold,
    }));
    
    res.status(200).json({
      success: true,
      count: report.length,
      data: report,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating product stock report',
      error: error.message,
    });
  }
};

// @desc    Get daily sales trend
// @route   GET /api/reports/sales-trend
// @access  Public
const getSalesTrend = async (req, res) => {
  try {
    const { days = 30 } = req.query;
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - parseInt(days));
    
    const salesTrend = await Sale.aggregate([
      {
        $match: {
          createdAt: { $gte: startDate },
          status: 'Completed',
        },
      },
      {
        $group: {
          _id: {
            $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
          },
          totalSales: { $sum: 1 },
          totalRevenue: { $sum: '$totalAmount' },
          totalItems: { $sum: '$totalItems' },
        },
      },
      { $sort: { _id: 1 } },
    ]);
    
    res.status(200).json({
      success: true,
      data: salesTrend,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'Error generating sales trend',
      error: error.message,
    });
  }
};

module.exports = {
  getInventorySummary,
  getSalesSummary,
  getProductStockReport,
  getSalesTrend,
};
