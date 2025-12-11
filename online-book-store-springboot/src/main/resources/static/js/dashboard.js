function getToken() {
  return localStorage.getItem('token');
}

async function loadMyOrders() {
  const token = getToken();
  if (!token) {
    window.location.href = '/login';
    return;
  }

  try {
    const res = await fetch('/api/orders', {
      headers: {
        'Authorization': 'Bearer ' + token
      }
    });

    if (!res.ok) {
      const text = await res.text();
      console.error('Failed to load orders:', res.status, text);
      document.getElementById('myOrders').innerHTML =
        `<li>Failed to load orders: ${res.status} — ${text}</li>`;
      return;
    }

    const orders = await res.json();
    const ul = document.getElementById('myOrders');
    ul.innerHTML = '';

    if (!orders || orders.length === 0) {
      ul.innerHTML = '<li>No orders found</li>';
      return;
    }

    orders.forEach(o => {
      const li = document.createElement('li');
      li.textContent = `Order #${o.id} - ₹${o.totalAmount} - ${o.createdAt ?? ''}`;
      ul.appendChild(li);
    });

  } catch (err) {
    console.error('Network or JS error while loading orders', err);
    document.getElementById('myOrders').innerHTML =
      '<li>Failed to load orders (network error). See console.</li>';
  }
}

document.addEventListener('DOMContentLoaded', () => {
  document.getElementById('logoutBtn')?.addEventListener('click', () => {
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('cart');
    localStorage.removeItem('email');
    window.location.href = '/login';
  });

  loadMyOrders();
});