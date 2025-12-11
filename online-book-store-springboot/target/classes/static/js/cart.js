function getToken(){
    return localStorage.getItem('token');
}

async function fetchServerCart() {
  const token = getToken();
  if (!token) return null;
  const res = await fetch('/api/cart', { headers: { 'Authorization': 'Bearer ' + token } });
  if (!res.ok) {
    console.error('Failed to fetch server cart', res.status);
    return null;
  }
  return res.json();
}

async function removeCartItemServer(id) {
  const token = getToken();
  const res = await fetch('/api/cart/remove/' + id, {
    method: 'DELETE',
    headers: { 'Authorization': 'Bearer ' + token }
  });
  return res.ok;
}

async function checkoutServer() {
  const token = getToken();
  if (!token) { alert('Please login to checkout'); window.location.href = '/login'; return; }
  const res = await fetch('/api/cart/checkout', { method: 'POST', headers: { 'Authorization': 'Bearer ' + token } });
  if (!res.ok) {
    const txt = await res.text();
    alert('Checkout failed: ' + txt);
    return;
  }
  const order = await res.json();
  alert('Order placed: ' + order.id);
  window.location.href = '/dashboard';
}

async function renderCart() {
  const tbody = document.getElementById('cartBody');
  tbody.innerHTML = '';

  const token = getToken();
  if (token) {
    // server-side cart
    const items = await fetchServerCart();
    if (items === null) {
      tbody.innerHTML = '<tr><td colspan="4">Unable to load cart</td></tr>';
      return;
    }
    if (items.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">Cart is empty</td></tr>';
      return;
    }
    let total = 0;
    items.forEach(ci => {
      const title = ci.book ? ci.book.title : 'Unknown';
      const line = (ci.book ? ci.book.price : 0) * ci.quantity;
      total += line;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${title}</td><td>${ci.quantity}</td><td>₹${line.toFixed(2)}</td><td><button class="removeBtn" data-id="${ci.id}">Remove</button></td>`;
      tbody.appendChild(tr);
    });

    const totalRow = document.createElement('tr');
    totalRow.innerHTML = `<td colspan="2"><strong>Total</strong></td><td colspan="2"><strong>₹${total.toFixed(2)}</strong></td>`;
    tbody.appendChild(totalRow);

    document.querySelectorAll('.removeBtn').forEach(btn => btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      await removeCartItemServer(id);
      renderCart();
    }));

  } else {
    const localCart = JSON.parse(localStorage.getItem('cart')||'[]');
    if (!localCart || localCart.length === 0) {
      tbody.innerHTML = '<tr><td colspan="4">Cart is empty</td></tr>';
      return;
    }
    const res = await fetch('/api/books');
    if (!res.ok) { tbody.innerHTML = '<tr><td colspan="4">Unable to load book details</td></tr>'; return; }
    const books = await res.json();
    let total = 0;
    localCart.forEach((it, idx) => {
      const book = books.find(b => b.id == it.bookId);
      const title = book ? book.title : 'Unknown';
      const line = (book ? book.price : 0) * it.quantity;
      total += line;
      const tr = document.createElement('tr');
      tr.innerHTML = `<td>${title}</td><td>${it.quantity}</td><td>₹${line.toFixed(2)}</td><td><button class="localRemove" data-i="${idx}">Remove</button></td>`;
      tbody.appendChild(tr);
    });
    const totalRow = document.createElement('tr');
    totalRow.innerHTML = `<td colspan="2"><strong>Total</strong></td><td colspan="2"><strong>₹${total.toFixed(2)}</strong></td>`;
    tbody.appendChild(totalRow);

    document.querySelectorAll('.localRemove').forEach(btn => btn.addEventListener('click', () => {
      const i = parseInt(btn.getAttribute('data-i'), 10);
      localCart.splice(i, 1);
      localStorage.setItem('cart', JSON.stringify(localCart));
      renderCart();
    }));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('token'); localStorage.removeItem('role'); localStorage.removeItem('cart'); localStorage.removeItem('email');
    window.location.href = '/login';
  });
  document.getElementById('checkoutBtn')?.addEventListener('click', () => {
    if (getToken()) checkoutServer();
    else { alert('Please login to checkout'); window.location.href = '/login'; }
  });
  renderCart();
});