const Order = require("../models/Order");

// Overall sales summary
exports.getSalesSummary = async (req, res) => {
  try {
    const orders = await Order.find({ orderStatus: { $ne: "Cancelled" } });

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);
    const totalOrders = orders.length;
    const paidOrders = orders.filter((o) => o.paymentStatus === "Paid").length;
    const pendingOrders = orders.filter((o) => o.paymentStatus === "Pending").length;

    res.json({ totalRevenue, totalOrders, paidOrders, pendingOrders });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Best-selling books
exports.getBestSellers = async (req, res) => {
  try {
    const result = await Order.aggregate([
      { $match: { orderStatus: { $ne: "Cancelled" } } },
      { $unwind: "$items" },
      {
        $group: {
          _id: "$items.book",
          title: { $first: "$items.title" },
          totalSold: { $sum: "$items.quantity" },
          totalRevenue: { $sum: { $multiply: ["$items.quantity", "$items.price"] } },
        },
      },
      { $sort: { totalSold: -1 } },
      { $limit: 5 },
    ]);
    res.json(result);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// Sales within a date range (?from=2026-01-01&to=2026-01-31)
exports.getSalesByDateRange = async (req, res) => {
  try {
    const { from, to } = req.query;
    if (!from || !to) {
      return res.status(400).json({ message: "Please provide 'from' and 'to' dates" });
    }

    const orders = await Order.find({
      createdAt: { $gte: new Date(from), $lte: new Date(to) },
      orderStatus: { $ne: "Cancelled" },
    });

    const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

    res.json({ from, to, totalOrders: orders.length, totalRevenue });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};