const express = require('express');
const router = express.Router();
const {
  getInventorySummary,
  getSalesSummary,
  getProductStockReport,
  getSalesTrend,
} = require('../controllers/reportController');

// Report routes
router.get('/inventory-summary', getInventorySummary);
router.get('/sales-summary', getSalesSummary);
router.get('/product-stock', getProductStockReport);
router.get('/sales-trend', getSalesTrend);

module.exports = router;
