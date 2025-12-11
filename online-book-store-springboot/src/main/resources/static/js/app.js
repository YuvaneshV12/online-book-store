function getToken() {
  return localStorage.getItem('token');
}

function getRole() {
  return localStorage.getItem('role');
}

function getEmail() {
  return localStorage.getItem('email');
}

function getLocalCart() {
  return JSON.parse(localStorage.getItem('cart') || '[]');
}
function saveLocalCart(cart) {
  localStorage.setItem('cart', JSON.stringify(cart));
}

async function addToCart(bookId, quantity = 1) {
  const token = getToken();
  if (!token) {
    const cart = getLocalCart();
    const existing = cart.find(c => c.bookId == bookId);
    if (existing) {
      existing.quantity += quantity;
    } else {
      cart.push({ bookId: Number(bookId), quantity: Number(quantity) });
    }
    saveLocalCart(cart);
    alert('Added to cart (local). Login to persist it.');
    window.location.href = '/cart';
    return;
  }

  try {
    const res = await fetch('/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ bookId: Number(bookId), quantity: Number(quantity) })
    });

    if (!res.ok) {
      const txt = await res.text();
      alert('Add to cart failed: ' + txt);
      return;
    }

    alert('Added to cart');
  } catch (err) {
    console.error('Add to cart error', err);
    alert('Add to cart failed (network error). See console.');
  }
}

async function buyNow(bookId, quantity = 1) {
  const token = getToken();
  if (!token) {
    const cart = getLocalCart();
    const existing = cart.find(c => c.bookId == bookId);
    if (existing) existing.quantity += quantity;
    else cart.push({ bookId: Number(bookId), quantity: Number(quantity) });
    saveLocalCart(cart);
    alert('Please login to complete purchase.');
    window.location.href = '/login';
    return;
  }

  try {
    const addRes = await fetch('/api/cart/add', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + token
      },
      body: JSON.stringify({ bookId: Number(bookId), quantity: Number(quantity) })
    });

    if (!addRes.ok) {
      const txt = await addRes.text();
      alert('Could not add item to cart: ' + txt);
      return;
    }

    const checkoutRes = await fetch('/api/cart/checkout', {
      method: 'POST',
      headers: { 'Authorization': 'Bearer ' + token }
    });

    if (!checkoutRes.ok) {
      const txt = await checkoutRes.text();
      alert('Checkout failed: ' + txt);
      return;
    }

    const order = await checkoutRes.json();
    alert('Purchase complete! Order ID: ' + order.id);
    window.location.href = '/dashboard';
  } catch (err) {
    console.error('Buy now error', err);
    alert('Purchase failed (network error). See console.');
  }
}

function hideAdminLinkIfNotAdmin() {
  try {
    const adminLink = document.querySelector('a[href="/admin"]');
    if (adminLink && getRole() !== 'ADMIN') {
      adminLink.style.display = 'none';
    }
  } catch (e) {
    console.error(e);
  }
}

function hookLogoutButton() {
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
}

function hookStoreButtons() {
  document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-book-id') || btn.dataset.bookId;
      if (!id) { alert('Book id missing'); return; }
      addToCart(id, 1);
    });
  });

  document.querySelectorAll('.buy-now-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const id = btn.getAttribute('data-book-id') || btn.dataset.bookId;
      if (!id) { alert('Book id missing'); return; }
      buyNow(id, 1);
    });
  });
}

document.addEventListener('DOMContentLoaded', () => {
  hookLogoutButton();
  hideAdminLinkIfNotAdmin();
  hookStoreButtons();
});