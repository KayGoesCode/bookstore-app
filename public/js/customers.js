const API = "/api/customers";

async function loadCustomers() {
  const res = await fetch(API);
  const customers = await res.json();

  const tbody = document.getElementById("customerTableBody");
  tbody.innerHTML = "";

  customers.forEach((c) => {
    const row = document.createElement("tr");
    row.innerHTML = `
      <td>${c.name}</td>
      <td>${c.email}</td>
      <td>${c.phone}</td>
      <td>${c.address || "-"}</td>
      <td>
        <button class="danger" onclick="deleteCustomer('${c._id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function deleteCustomer(id) {
  if (!confirm("Delete this customer?")) return;
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadCustomers();
}

document.getElementById("customerForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const newCustomer = {
    name: document.getElementById("name").value,
    email: document.getElementById("email").value,
    phone: document.getElementById("phone").value,
    address: document.getElementById("address").value,
  };

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newCustomer),
  });

  if (res.ok) {
    document.getElementById("customerForm").reset();
    loadCustomers();
  } else {
    const err = await res.json();
    alert("Error: " + err.message);
  }
});

loadCustomers();