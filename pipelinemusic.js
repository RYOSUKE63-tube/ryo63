const cart = new Map();
const money = (amount) => `¥${amount.toLocaleString('ja-JP')}`;

const cartCount = document.getElementById('cartCount');
const cartItems = document.getElementById('cartItems');
const total = document.getElementById('total');
const checkout = document.getElementById('checkout');
const drawer = document.getElementById('drawer');
const overlay = document.getElementById('overlay');
const toast = document.getElementById('toast');
const modal = document.getElementById('modal');
let toastTimer;

// 商品カテゴリーの絞り込み
const filters = document.querySelectorAll('.filter');

filters.forEach((button) => {
  button.addEventListener('click', () => {
    const activeFilter = document.querySelector('.filter.active');

    if (activeFilter) {
      activeFilter.classList.remove('active');
    }

    button.classList.add('active');

    const selectedGroup = button.dataset.filter;
    let visibleProducts = 0;

    document.querySelectorAll('.product').forEach((product) => {
      const isVisible =
        selectedGroup === 'all' ||
        product.dataset.group === selectedGroup;

      product.hidden = !isVisible;

      if (isVisible) {
        visibleProducts += 1;
      }
    });

    const oldMessage = document.getElementById('noResults');

    if (oldMessage) {
      oldMessage.remove();
    }

    if (visibleProducts === 0) {
      const message = document.createElement('p');
      message.id = 'noResults';
      message.className = 'empty-results';
      message.textContent = 'このカテゴリーの商品は準備中です。';
      document.getElementById('products').append(message);
    }
  });
});

// 商品をBAGに追加
const addButtons = document.querySelectorAll('.add');

addButtons.forEach((button) => {
  button.addEventListener('click', () => {
    const product = button.closest('.product');
    const id = product.dataset.id;
    const existingItem = cart.get(id);

    cart.set(id, {
      id,
      title: product.dataset.title,
      artist: product.dataset.artist,
      price: Number(product.dataset.price),
      cover: product.dataset.cover,
      qty: (existingItem ? existingItem.qty : 0) + 1
    });

    renderCart();

    toast.classList.add('show');
    window.clearTimeout(toastTimer);

    toastTimer = window.setTimeout(() => {
      toast.classList.remove('show');
    }, 1500);
  });
});

// BAGの内容と合計金額を更新
function renderCart() {
  let itemCount = 0;
  let subtotal = 0;

  cartItems.innerHTML = '';

  if (cart.size === 0) {
    cartItems.innerHTML =
      '<p class="cart-empty">カートは空です。気になる一枚を追加してみてください。</p>';
  }

  cart.forEach((item) => {
    itemCount += item.qty;
    subtotal += item.price * item.qty;

    const row = document.createElement('div');
    row.className = 'cart-row';

    const jacket = document.createElement('div');
    jacket.className = `mini-cover ${item.cover}`;

    const details = document.createElement('div');

    const title = document.createElement('h3');
    title.textContent = item.title;

    const artist = document.createElement('small');
    artist.textContent = item.artist;

    const quantity = document.createElement('div');
    quantity.className = 'qty';

    const minus = document.createElement('button');
    minus.type = 'button';
    minus.dataset.action = 'minus';
    minus.dataset.id = item.id;
    minus.setAttribute('aria-label', '1点減らす');
    minus.textContent = '−';

    const quantityNumber = document.createElement('span');
    quantityNumber.textContent = item.qty;

    const plus = document.createElement('button');
    plus.type = 'button';
    plus.dataset.action = 'plus';
    plus.dataset.id = item.id;
    plus.setAttribute('aria-label', '1点増やす');
    plus.textContent = '＋';

    quantity.append(minus, quantityNumber, plus);
    details.append(title, artist, quantity);

    const itemPrice = document.createElement('div');
    itemPrice.className = 'cart-price';
    itemPrice.textContent = money(item.price * item.qty);

    row.append(jacket, details, itemPrice);
    cartItems.append(row);
  });

  cartCount.textContent = itemCount;
  total.textContent = money(subtotal);
  checkout.disabled = cart.size === 0;
}

// BAG内の数量変更
cartItems.addEventListener('click', (event) => {
  const button = event.target.closest('button[data-action]');

  if (!button) {
    return;
  }

  const item = cart.get(button.dataset.id);

  if (!item) {
    return;
  }

  if (button.dataset.action === 'plus') {
    item.qty += 1;
  } else {
    item.qty -= 1;
  }

  if (item.qty <= 0) {
    cart.delete(item.id);
  }

  renderCart();
});

// BAGを開閉
function openCart() {
  drawer.classList.add('open');
  overlay.classList.add('open');
}

function closeCart() {
  drawer.classList.remove('open');
  overlay.classList.remove('open');
}

document.getElementById('openCart').addEventListener('click', openCart);
document.getElementById('closeCart').addEventListener('click', closeCart);
overlay.addEventListener('click', closeCart);

document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    closeCart();
    modal.classList.remove('open');
  }
});

// デモ注文の完了画面
checkout.addEventListener('click', () => {
  closeCart();
  modal.classList.add('open');
});

document.getElementById('finish').addEventListener('click', () => {
  modal.classList.remove('open');
  cart.clear();
  renderCart();
});

modal.addEventListener('click', (event) => {
  if (event.target === modal) {
    modal.classList.remove('open');
  }
});

// 画像がまだない場合はCSSの仮デザインを表示
document.querySelectorAll('.product-jacket').forEach((image) => {
  image.addEventListener('error', () => {
    image.remove();
  });
});

renderCart();