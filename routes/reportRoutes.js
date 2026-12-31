const express = require("express");
const router = express.Router();
const {
  getSalesSummary,
  getBestSellers,
  getSalesByDateRange,
} = require("../controllers/reportController");

router.get("/summary", getSalesSummary);
router.get("/best-sellers", getBestSellers);
router.get("/by-date", getSalesByDateRange);

module.exports = router;