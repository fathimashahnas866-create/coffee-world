const menuToggle = document.querySelector('.menu-toggle');
const header = document.querySelector('.site-header');
const navLinks = document.querySelectorAll('.nav-links a');
const cart = new Map();
const toast = document.querySelector('.toast');
let toastTimer;

menuToggle.addEventListener('click', () => {
  const expanded = menuToggle.getAttribute('aria-expanded') === 'true';
  menuToggle.setAttribute('aria-expanded', String(!expanded));
  menuToggle.setAttribute('aria-label', expanded ? 'Open navigation' : 'Close navigation');
  header.classList.toggle('nav-open', !expanded);
});

navLinks.forEach(link => link.addEventListener('click', () => {
  header.classList.remove('nav-open');
  menuToggle.setAttribute('aria-expanded', 'false');
  menuToggle.setAttribute('aria-label', 'Open navigation');
}));

function showToast(message) {
  toast.textContent = message;
  toast.classList.add('visible');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('visible'), 2300);
}

function updateCart() {
  const count = [...cart.values()].reduce((sum, item) => sum + item.quantity, 0);
  document.querySelector('.cart-count').textContent = count;
  document.querySelector('.drawer-count').textContent = `(${count})`;
  const items = document.querySelector('.cart-items');
  const total = [...cart.values()].reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.querySelector('.cart-total strong').textContent = `$${total.toFixed(2)}`;
  if (!cart.size) {
    items.innerHTML = '<p class="empty-cart">Your bag is taking a little break.<br>Add a coffee you love to get started.</p>';
    return;
  }
  items.innerHTML = [...cart.entries()].map(([name, item]) => `<div class="cart-row"><div><h3>${name}</h3><p>Qty ${item.quantity} · $${item.price.toFixed(2)} each</p></div><div><strong>$${(item.price * item.quantity).toFixed(2)}</strong><button class="remove-item" data-remove="${name}" aria-label="Remove ${name}">×</button></div></div>`).join('');
  items.querySelectorAll('.remove-item').forEach(button => button.addEventListener('click', () => {
    cart.delete(button.dataset.remove);
    updateCart();
  }));
}

document.querySelectorAll('.add-cart, .best-add').forEach(button => button.addEventListener('click', () => {
  const { name, price } = button.dataset;
  const current = cart.get(name) || { price: Number(price), quantity: 0 };
  current.quantity += 1;
  cart.set(name, current);
  updateCart();
  showToast(`${name} added to your bag`);
}));

const openCart = () => {
  document.body.classList.add('cart-open');
  document.querySelector('.cart-drawer').setAttribute('aria-hidden', 'false');
  document.querySelector('.drawer-close').focus();
};
const closeCart = () => {
  document.body.classList.remove('cart-open');
  document.querySelector('.cart-drawer').setAttribute('aria-hidden', 'true');
};
document.querySelector('.cart-trigger').addEventListener('click', openCart);
document.querySelector('.drawer-close').addEventListener('click', closeCart);
document.querySelector('.drawer-backdrop').addEventListener('click', closeCart);
document.addEventListener('keydown', event => { if (event.key === 'Escape') closeCart(); });

const track = document.querySelector('.review-track');
let reviewIndex = 0;
function moveReviews(direction) {
  const cards = track.querySelectorAll('.review-card');
  const maxIndex = Math.max(0, cards.length - (window.innerWidth <= 640 ? 1 : 2));
  reviewIndex = Math.min(maxIndex, Math.max(0, reviewIndex + direction));
  const cardWidth = cards[0].getBoundingClientRect().width + 14;
  track.style.transform = `translateX(-${reviewIndex * cardWidth}px)`;
}
document.querySelector('.review-controls .prev').addEventListener('click', () => moveReviews(-1));
document.querySelector('.review-controls .next').addEventListener('click', () => moveReviews(1));
window.addEventListener('resize', () => { reviewIndex = 0; track.style.transform = ''; });

document.querySelector('.contact-form').addEventListener('submit', async event => {
  event.preventDefault();
  const form = event.currentTarget;
  const status = form.querySelector('.form-status');
  const submitButton = form.querySelector('[type="submit"]');
  const originalButtonText = submitButton.innerHTML;
  submitButton.disabled = true;
  submitButton.textContent = 'Sending…';
  status.textContent = '';

  try {
    const response = await fetch('https://api.web3forms.com/submit', {
      method: 'POST',
      body: new FormData(form),
    });
    const result = await response.json();
    if (!response.ok || !result.success) {
      throw new Error(result.message || 'Your message could not be sent.');
    }
    status.textContent = 'Thanks for your note. We’ll be in touch soon.';
    form.reset();
  } catch (error) {
    status.textContent = error.message || 'Something went wrong. Please try again.';
  } finally {
    submitButton.disabled = false;
    submitButton.innerHTML = originalButtonText;
  }
});

document.querySelector('.checkout-button').addEventListener('click', () => {
  if (!cart.size) {
    showToast('Add a coffee to your bag first');
    return;
  }
  showToast('Thanks! Your order is ready for our team.');
  closeCart();
});

if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('is-visible');
      observer.unobserve(entry.target);
    }
  }), { threshold: 0.12 });
  document.querySelectorAll('.reveal').forEach(element => observer.observe(element));
} else {
  document.querySelectorAll('.reveal').forEach(element => element.classList.add('is-visible'));
}
