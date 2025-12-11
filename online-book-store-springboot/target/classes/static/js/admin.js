function getToken() {
  return localStorage.getItem('token');
}
function getRole() {
  return localStorage.getItem('role');
}

async function loadBooks() {
  const token = getToken();
  const res = await fetch('/api/admin/books', {
    headers: { 'Authorization': 'Bearer ' + token }
  });

  if (!res.ok) {
    alert('Failed to load books');
    return;
  }

  const books = await res.json();
  const tbody = document.getElementById('adminBookTable');
  tbody.innerHTML = '';

  books.forEach(b => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${b.id}</td>
      <td>${b.title}</td>
      <td>${b.author}</td>
      <td>${b.price}</td>
      <td>${b.stock}</td>
      <td>
        <button class="editBtn" data-id="${b.id}">Edit</button>
        <button class="deleteBtn" data-id="${b.id}">Delete</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  document.querySelectorAll('.editBtn').forEach(btn => btn.addEventListener('click', () => editBook(btn.getAttribute('data-id'))));
  document.querySelectorAll('.deleteBtn').forEach(btn => btn.addEventListener('click', () => deleteBook(btn.getAttribute('data-id'))));
}

async function editBook(id) {
  const token = getToken();
  const res = await fetch('/api/admin/books', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  if (!res.ok) return;
  const books = await res.json();
  const book = books.find(b => b.id == id);
  if (!book) return;

  document.getElementById('bookId').value = book.id;
  document.getElementById('title').value = book.title;
  document.getElementById('author').value = book.author;
  document.getElementById('category').value = book.category || '';
  document.getElementById('price').value = book.price;
  document.getElementById('stock').value = book.stock;
  document.getElementById('description').value = book.description || '';
  document.getElementById('formTitle').textContent = 'Edit Book';
}

async function deleteBook(id) {
  if (!confirm('Delete?')) return;
  const token = getToken();
  const res = await fetch('/api/admin/books/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  if (!res.ok) {
    alert('Delete failed');
    return;
  }
  loadBooks();
}

async function saveBook(e) {
  e.preventDefault();
  const token = getToken();
  const id = document.getElementById('bookId').value;
  const book = {
    title: document.getElementById('title').value,
    author: document.getElementById('author').value,
    category: document.getElementById('category').value,
    price: parseFloat(document.getElementById('price').value),
    stock: parseInt(document.getElementById('stock').value),
    description: document.getElementById('description').value
  };

  let url = '/api/admin/books';
  let method = 'POST';
  if (id) {
    url = '/api/admin/books/' + id;
    method = 'PUT';
  }

  const res = await fetch(url, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': 'Bearer ' + token
    },
    body: JSON.stringify(book)
  });

  if (!res.ok) {
    alert('Save failed');
    return;
  }

  clearForm();
  loadBooks();
}

function clearForm() {
  document.getElementById('bookId').value = '';
  document.getElementById('title').value = '';
  document.getElementById('author').value = '';
  document.getElementById('category').value = '';
  document.getElementById('price').value = '';
  document.getElementById('stock').value = '';
  document.getElementById('description').value = '';
  document.getElementById('formTitle').textContent = 'Add / Edit Book';
}

async function loadOrders() {
  const token = getToken();
  const res = await fetch('/api/admin/orders', {
    headers: { 'Authorization': 'Bearer ' + token }
  });
  if (!res.ok) {
    const body = await res.text();
    alert('Failed to load orders: ' + res.status + ' — ' + body);
    return;
  }
  const orders = await res.json();
  const list = document.getElementById('ordersList');
  list.innerHTML = '';
  orders.forEach(o => {
    const li = document.createElement('li');
    li.textContent = `Order #${o.id} - ${o.customerEmail} - ₹${o.totalAmount}`;
    list.appendChild(li);
  });
}

document.addEventListener('DOMContentLoaded', () => {
  if (getRole() !== 'ADMIN' || !getToken()) {
    alert('Access denied — Admins only.');
    window.location.href = '/';
    return;
  }

  document.getElementById('bookForm').addEventListener('submit', saveBook);
  document.getElementById('clearFormBtn').addEventListener('click', clearForm);

  document.getElementById('loadOrdersBtn').addEventListener('click', loadOrders);

  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('cart');
      localStorage.removeItem('email');
      window.location.href = '/login';
    });
  }

  loadBooks();
});