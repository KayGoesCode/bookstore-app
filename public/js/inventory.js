const API = "/api/books";

async function loadBooks() {
  const search = document.getElementById("searchBox").value;
  const res = await fetch(`${API}?search=${encodeURIComponent(search)}`);
  const books = await res.json();

  const tbody = document.getElementById("bookTableBody");
  tbody.innerHTML = "";

  books.forEach((book) => {
    const row = document.createElement("tr");
    const lowStock = book.stock <= 5;
    row.innerHTML = `
      <td>${book.title}</td>
      <td>${book.author}</td>
      <td>${book.category}</td>
      <td>₹${book.price}</td>
      <td class="${lowStock ? "low-stock" : ""}">${book.stock}${lowStock ? " ⚠️" : ""}</td>
      <td>
        <button class="danger" onclick="deleteBook('${book._id}')">Delete</button>
      </td>
    `;
    tbody.appendChild(row);
  });
}

async function deleteBook(id) {
  if (!confirm("Delete this book?")) return;
  await fetch(`${API}/${id}`, { method: "DELETE" });
  loadBooks();
}

document.getElementById("bookForm").addEventListener("submit", async (e) => {
  e.preventDefault();

  const newBook = {
    title: document.getElementById("title").value,
    author: document.getElementById("author").value,
    isbn: document.getElementById("isbn").value,
    category: document.getElementById("category").value || "General",
    price: Number(document.getElementById("price").value),
    stock: Number(document.getElementById("stock").value),
  };

  const res = await fetch(API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(newBook),
  });

  if (res.ok) {
    document.getElementById("bookForm").reset();
    loadBooks();
  } else {
    const err = await res.json();
    alert("Error: " + err.message);
  }
});

// Load books when page opens
loadBooks();