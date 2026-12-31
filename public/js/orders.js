let currentItems = []; // { bookId, title, quantity, price }
let booksCache = [];

async function loadCustomersDropdown() {
  const res = await fetch("/api/customers");
  const customers = await res.json();
  const select = document.getElementById("customerSelect");
  select.innerHTML = '<option value="">Select Customer</option>';
  customers.forEach((c) => {
    select.innerHTML += `<option value="${c._id}">${c.name} (${c.email})</option>`;
  });
}

async function loadBooksDropdown() {
  const res = await fetch("/api/books");
  booksCache = await res.json();
  const select = document.getElementById("bookSelect");
  select.innerHTML = '<option value="">Select Book</option>';
  booksCache.forEach((b) => {
    select.innerHTML += `<option value="${b._id}">${b.title} (₹${b.price}, stock: ${b.stock})</option>`;
  });
}

function addItem() {
  const bookId = document.getElementById("bookSelect").value;
  const qty = Number(document.getElementById("qtyInput").value);

  if (!bookId) return alert("Please select a book");
  if (qty < 1) return alert("Quantity must be at least 1");

  const book = booksCache.find((b) => b._id === bookId);
  currentItems.push({ bookId, title: book.title, quantity: qty, price: book.price });

  renderItemsList();
}

function removeItem(index) {
  currentItems.splice(index, 1);
  renderItemsList();
}

function renderItemsList() {
  const div = document.getElementById("itemsList");
  if (currentItems.length === 0) {
    div.innerHTML = "<p style='color:#6b7280; margin-bottom:10px;'>No items added yet.</p>";
    return;
  }
  div.innerHTML = currentItems
    .map(
      (item, i) =>
        `<div style="display:flex; justify-content:space-between; padding:6px 0; border-bottom:1px solid #e5e7eb;">
          <span>${item.title} × ${item.quantity} (₹${item.price} each)</span>
          <button class="danger" onclick="removeItem(${i})" style="padding:4px 10px;">Remove</button>
        </div>`
    )
    .join("");
}

async function placeOrder() {
  const customerId = document.getElementById("customerSelect").value;
  if (!customerId) return alert("Please select a customer");
  if (currentItems.length === 0) return alert("Please add at least one item");

  const payload = {
    customer: customerId,
    items: currentItems.map((item) => ({ book: item.bookId, quantity: item.quantity })),
  };

  const res = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  if (res.ok) {
    currentItems = [];
    renderItemsList();
    document.getElementById("customerSelect").value = "";
    loadBooksDropdown(); // refresh stock numbers
    loadOrders();
    alert("Order placed successfully!");
  } else {
    const err = await res.json();
    alert("Error: " + err.message);
  }
}

async function loadOrders() {
  const res = await fetch("/api/orders");
  const orders = await res.json();

  const tbody = document.getElementById("orderTableBody");
  tbody.innerHTML = "";

  orders.forEach((order) => {
    const itemsSummary = order.items.map((i) => `${i.title} ×${i.quantity}`).join(", ");
    const paymentBadge =
      order.paymentStatus === "Paid"
        ? `<span class="badge paid">Paid</span>`
        : `<span class="badge pending">Pending</span>`;

    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${order.customer ? order.customer.name : "Unknown"}</td>
      <td>${itemsSummary}</td>
      <td>₹${order.totalAmount}</td>
      <td>${paymentBadge}</td>
      <td>${order.orderStatus}</td>
      <td>
        ${
          order.paymentStatus === "Pending"
            ? `<button onclick="markPaid('${order._id}')">Mark Paid</button>`
            : ""
        }
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function markPaid(orderId) {
  await fetch(`/api/orders/${orderId}/payment`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentStatus: "Paid" }),
  });
  loadOrders();
}

// Initial load
loadCustomersDropdown();
loadBooksDropdown();
loadOrders();