async function loadSummary() {
  const res = await fetch("/api/reports/summary");
  const data = await res.json();

  const grid = document.getElementById("statsGrid");
  grid.innerHTML = `
    <div class="stat-box">
      <div class="value">₹${data.totalRevenue}</div>
      <div class="label">Total Revenue</div>
    </div>
    <div class="stat-box">
      <div class="value">${data.totalOrders}</div>
      <div class="label">Total Orders</div>
    </div>
    <div class="stat-box">
      <div class="value">${data.paidOrders}</div>
      <div class="label">Paid Orders</div>
    </div>
    <div class="stat-box">
      <div class="value">${data.pendingOrders}</div>
      <div class="label">Pending Payments</div>
    </div>
  `;
}

async function loadLowStock() {
  const res = await fetch("/api/books/low-stock");
  const books = await res.json();

  const tbody = document.getElementById("lowStockBody");
  tbody.innerHTML = books.length
    ? books.map((b) => `<tr><td>${b.title}</td><td>${b.author}</td><td class="low-stock">${b.stock}</td></tr>`).join("")
    : `<tr><td colspan="3" style="color:#6b7280;">No low-stock books 🎉</td></tr>`;
}

async function loadBestSellers() {
  const res = await fetch("/api/reports/best-sellers");
  const data = await res.json();

  const tbody = document.getElementById("bestSellersBody");
  tbody.innerHTML = data.length
    ? data.map((b) => `<tr><td>${b.title}</td><td>${b.totalSold}</td><td>₹${b.totalRevenue}</td></tr>`).join("")
    : `<tr><td colspan="3" style="color:#6b7280;">No sales yet</td></tr>`;
}

loadSummary();
loadLowStock();
loadBestSellers();