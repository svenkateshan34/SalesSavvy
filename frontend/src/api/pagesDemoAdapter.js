const STORE_KEY = 'ss_pages_demo_store_v1';

const INITIAL_CATEGORIES = [
  { id: 1, name: 'Electronics', slug: 'electronics', description: 'Smart gadgets, audio gear, and productivity hardware', active: true },
  { id: 2, name: 'Workspace & Office', slug: 'workspace-office', description: 'Ergonomic desks, chairs, lighting, and studio essentials', active: true },
  { id: 3, name: 'Lifestyle & Carry', slug: 'lifestyle-carry', description: 'Minimalist bags, drinkware, and everyday travel gear', active: true },
  { id: 4, name: 'Smart Home', slug: 'smart-home', description: 'Connected home comfort, air quality, and ambient lighting', active: true }
];

const INITIAL_PRODUCTS = [
  {
    id: 1,
    name: 'AeroSound Pro ANC Headphones',
    sku: 'SS-ELEC-001',
    description: 'Studio-grade hybrid active noise cancelling wireless headphones with 40-hour battery life and multipoint Bluetooth 5.3.',
    price: 189.99,
    stockQuantity: 35,
    inStock: true,
    categoryId: 1,
    categoryName: 'Electronics',
    categorySlug: 'electronics',
    tags: ['bestseller', 'anc', 'wireless', 'audio'],
    imageUrls: ['https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 2,
    name: 'KeyCraft 75% Mechanical Keyboard',
    sku: 'SS-ELEC-002',
    description: 'Hot-swappable aluminum mechanical keyboard with tactile switches, PBT keycaps, and tri-mode wireless connectivity.',
    price: 129.0,
    stockQuantity: 28,
    inStock: true,
    categoryId: 1,
    categoryName: 'Electronics',
    categorySlug: 'electronics',
    tags: ['tech', 'keyboard', 'workspace', 'wireless'],
    imageUrls: ['https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 3,
    name: 'Lumina Desk Bar LED Light',
    sku: 'SS-WORK-003',
    description: 'Asymmetric monitor light bar with stepless dimming, warm-to-cool color tuning, and zero screen glare.',
    price: 54.5,
    stockQuantity: 42,
    inStock: true,
    categoryId: 2,
    categoryName: 'Workspace & Office',
    categorySlug: 'workspace-office',
    tags: ['ergonomic', 'desk', 'lighting'],
    imageUrls: ['https://images.unsplash.com/photo-1507473885765-e6ed057f782c?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 4,
    name: 'ErgoLift Aluminum Laptop Stand',
    sku: 'SS-WORK-004',
    description: 'Precision CNC-machined foldable laptop riser supporting 11 to 17-inch notebooks for healthy posture.',
    price: 44.99,
    stockQuantity: 50,
    inStock: true,
    categoryId: 2,
    categoryName: 'Workspace & Office',
    categorySlug: 'workspace-office',
    tags: ['ergonomic', 'bestseller', 'desk', 'stand'],
    imageUrls: ['https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 5,
    name: 'Nomad Weatherproof Commuter Pack',
    sku: 'SS-LIFE-005',
    description: '22L recycled ballistic nylon backpack with padded 16-inch laptop vault and hidden quick-access passport pocket.',
    price: 98.0,
    stockQuantity: 19,
    inStock: true,
    categoryId: 3,
    categoryName: 'Lifestyle & Carry',
    categorySlug: 'lifestyle-carry',
    tags: ['backpack', 'waterproof', 'travel'],
    imageUrls: ['https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 6,
    name: 'ThermoPure Insulated Flask 750ml',
    sku: 'SS-LIFE-006',
    description: 'Double-wall vacuum stainless steel bottle keeping beverages icy for 24h or steaming hot for 12h.',
    price: 29.95,
    stockQuantity: 8,
    inStock: true,
    categoryId: 3,
    categoryName: 'Lifestyle & Carry',
    categorySlug: 'lifestyle-carry',
    tags: ['eco', 'bottle', 'everyday'],
    imageUrls: ['https://images.unsplash.com/photo-1602143407151-7111542de6e8?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 7,
    name: 'AuraSense Smart Air Purifier',
    sku: 'SS-HOME-007',
    description: 'True HEPA H13 compact room purifier with real-time PM2.5 sensor, whisper-quiet night mode, and app control.',
    price: 149.0,
    stockQuantity: 14,
    inStock: true,
    categoryId: 4,
    categoryName: 'Smart Home',
    categorySlug: 'smart-home',
    tags: ['smart-home', 'wellness', 'air'],
    imageUrls: ['https://images.unsplash.com/photo-1585771724684-38269d6639fd?auto=format&fit=crop&w=800&q=80'],
    active: true
  },
  {
    id: 8,
    name: 'Solstice Smart Ambient Lamp',
    sku: 'SS-HOME-008',
    description: '16-million color frosted glass bedside lamp with sunrise alarm simulation and voice assistant support.',
    price: 64.0,
    stockQuantity: 7,
    inStock: true,
    categoryId: 4,
    categoryName: 'Smart Home',
    categorySlug: 'smart-home',
    tags: ['smart-home', 'decor', 'lighting'],
    imageUrls: ['https://images.unsplash.com/photo-1513506003901-1e6a229e2d15?auto=format&fit=crop&w=800&q=80'],
    active: true
  }
];

const SHIPPING_OPTIONS = [
  { code: 'STANDARD', label: 'Standard Shipping (5-7 business days)', cost: 5.99 },
  { code: 'EXPRESS', label: 'Express Shipping (2-3 business days)', cost: 14.99 },
  { code: 'NEXT_DAY', label: 'Next-Day Priority Delivery', cost: 24.99 }
];

function getInitialStore() {
  return {
    users: [
      { id: 1, fullName: 'Sales Savvy Admin', email: 'admin@salessavvy.com', password: 'Admin@123', role: 'ADMIN', active: true, phone: '+91-9876543210', city: 'Bengaluru', country: 'India' },
      { id: 2, fullName: 'Alex Mercer', email: 'customer@salessavvy.com', password: 'Customer@123', role: 'CUSTOMER', active: true, phone: '+91-9876501234', address: '42 MG Road', city: 'Bengaluru', state: 'KA', postalCode: '560001', country: 'India' }
    ],
    categories: INITIAL_CATEGORIES,
    products: INITIAL_PRODUCTS,
    carts: {},
    orders: [
      {
        id: 1,
        orderNumber: 'SS-20261201-DEMO01',
        customerId: 2,
        customerName: 'Alex Mercer',
        customerEmail: 'customer@salessavvy.com',
        status: 'DELIVERED',
        shippingMethod: 'EXPRESS',
        shippingMethodLabel: 'Express Shipping (2-3 business days)',
        subtotal: 234.98,
        shippingCost: 14.99,
        totalAmount: 249.97,
        shippingName: 'Alex Mercer',
        shippingAddress: '42 MG Road, Bengaluru, KA 560001, India',
        shippingPhone: '+91-9876501234',
        items: [
          { id: 1, productId: 1, productName: 'AeroSound Pro ANC Headphones', productSku: 'SS-ELEC-001', unitPrice: 189.99, quantity: 1, lineTotal: 189.99 },
          { id: 2, productId: 4, productName: 'ErgoLift Aluminum Laptop Stand', productSku: 'SS-WORK-004', unitPrice: 44.99, quantity: 1, lineTotal: 44.99 }
        ],
        payment: {
          id: 1,
          orderId: 1,
          orderNumber: 'SS-20261201-DEMO01',
          customerName: 'Alex Mercer',
          customerEmail: 'customer@salessavvy.com',
          gateway: 'STRIPE',
          status: 'COMPLETED',
          transactionId: 'pi_seed_DEMO01',
          amount: 249.97,
          currency: 'INR',
          maskedAccount: 'Stripe Visa •••• 4242',
          createdAt: new Date().toISOString()
        },
        createdAt: new Date().toISOString()
      }
    ]
  };
}

function loadStore() {
  try {
    const raw = localStorage.getItem(STORE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  const init = getInitialStore();
  localStorage.setItem(STORE_KEY, JSON.stringify(init));
  return init;
}

function saveStore(store) {
  localStorage.setItem(STORE_KEY, JSON.stringify(store));
}

function reply(config, status, data) {
  return Promise.resolve({ data, status, statusText: 'OK', headers: {}, config });
}

function fail(config, status, message) {
  return Promise.reject({ response: { status, data: { status, message } }, config, message });
}

function currentUserFromStore(store) {
  try {
    const saved = JSON.parse(localStorage.getItem('ss_user') || 'null');
    return store.users.find((u) => u.id === saved?.id) || saved;
  } catch {
    return null;
  }
}

export function createPagesDemoAdapter() {
  return async (config) => {
    const store = loadStore();
    const method = (config.method || 'get').toUpperCase();
    const rawUrl = (config.url || '').replace(/^\/api/, '');
    const path = rawUrl.split('?')[0];
    const params = config.params || {};
    const body = typeof config.data === 'string' ? JSON.parse(config.data || '{}') : (config.data || {});
    const user = currentUserFromStore(store);

    // Public catalog endpoints
    if (method === 'GET' && path === '/catalog/categories') {
      return reply(config, 200, store.categories.filter((c) => c.active));
    }
    if (method === 'GET' && path === '/catalog/tags') {
      const tagSet = new Set();
      store.products.filter((p) => p.active).forEach((p) => (p.tags || []).forEach((t) => tagSet.add(t)));
      return reply(config, 200, Array.from(tagSet).sort());
    }
    if (method === 'GET' && path === '/catalog/shipping-methods') {
      return reply(config, 200, SHIPPING_OPTIONS);
    }
    if (method === 'GET' && path === '/catalog/products') {
      let list = store.products.filter((p) => p.active);
      if (params.categoryId) list = list.filter((p) => String(p.categoryId) === String(params.categoryId));
      if (params.tag) list = list.filter((p) => (p.tags || []).includes(String(params.tag).toLowerCase()));
      if (params.query) {
        const q = String(params.query).toLowerCase();
        list = list.filter(
          (p) =>
            p.name.toLowerCase().includes(q) ||
            p.description.toLowerCase().includes(q) ||
            p.sku.toLowerCase().includes(q) ||
            (p.tags || []).some((t) => t.toLowerCase().includes(q))
        );
      }
      return reply(config, 200, list);
    }
    if (method === 'GET' && /^\/catalog\/products\/\d+$/.test(path)) {
      const id = Number(path.split('/').pop());
      const prod = store.products.find((p) => p.id === id);
      return prod ? reply(config, 200, prod) : fail(config, 404, 'Product not found');
    }

    // Auth endpoints
    if (method === 'POST' && (path === '/auth/customer/login' || path === '/auth/admin/login')) {
      const expectedRole = path.includes('/admin/') ? 'ADMIN' : 'CUSTOMER';
      const found = store.users.find((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase());
      if (!found || found.password !== body.password) return fail(config, 401, 'Invalid email or password.');
      if (found.role !== expectedRole) return fail(config, 403, `This portal is restricted to ${expectedRole.toLowerCase()} accounts.`);
      const { password, ...safeUser } = found;
      return reply(config, 200, { token: `pages-demo-jwt-${found.id}`, tokenType: 'Bearer', expiresInMs: 86400000, user: safeUser, message: 'Signed in successfully.' });
    }
    if (method === 'POST' && path === '/auth/customer/register') {
      if (store.users.some((u) => u.email.toLowerCase() === String(body.email || '').toLowerCase())) {
        return fail(config, 400, 'An account with this email already exists.');
      }
      const nextId = Math.max(0, ...store.users.map((u) => u.id)) + 1;
      const newUser = { id: nextId, ...body, role: 'CUSTOMER', active: true, createdAt: new Date().toISOString() };
      store.users.push(newUser);
      saveStore(store);
      const { password, ...safeUser } = newUser;
      return reply(config, 201, {
        token: `pages-demo-jwt-${newUser.id}`,
        tokenType: 'Bearer',
        expiresInMs: 86400000,
        user: safeUser,
        message: `Registration successful! Welcome to SalesSavvy, ${safeUser.fullName}.`,
        emailSent: false
      });
    }

    // Customer Cart
    if (path.startsWith('/cart')) {
      const uid = user?.id || 2;
      const items = store.carts[uid] || [];
      const computeCart = (list) => {
        const totalItems = list.reduce((s, i) => s + i.quantity, 0);
        const subtotal = Number(list.reduce((s, i) => s + i.lineTotal, 0).toFixed(2));
        return { cartId: uid, items: list, totalItems, subtotal };
      };
      if (method === 'GET' && path === '/cart') return reply(config, 200, computeCart(items));
      if (method === 'POST' && path === '/cart/items') {
        const prod = store.products.find((p) => p.id === Number(body.productId));
        if (!prod) return fail(config, 404, 'Product not found');
        const existing = items.find((i) => i.productId === prod.id);
        if (existing) {
          existing.quantity += Number(body.quantity || 1);
          existing.lineTotal = Number((existing.quantity * existing.unitPrice).toFixed(2));
        } else {
          items.push({
            id: Date.now(),
            productId: prod.id,
            productName: prod.name,
            productSku: prod.sku,
            imageUrl: prod.imageUrls?.[0] || null,
            unitPrice: prod.price,
            quantity: Number(body.quantity || 1),
            availableStock: prod.stockQuantity,
            lineTotal: Number((prod.price * Number(body.quantity || 1)).toFixed(2))
          });
        }
        store.carts[uid] = items;
        saveStore(store);
        return reply(config, 200, computeCart(items));
      }
      if (method === 'PUT' && /^\/cart\/items\/\d+$/.test(path)) {
        const itemId = Number(path.split('/').pop());
        const nextList = Number(body.quantity) <= 0
          ? items.filter((i) => i.id !== itemId)
          : items.map((i) => (i.id === itemId ? { ...i, quantity: Number(body.quantity), lineTotal: Number((i.unitPrice * Number(body.quantity)).toFixed(2)) } : i));
        store.carts[uid] = nextList;
        saveStore(store);
        return reply(config, 200, computeCart(nextList));
      }
      if (method === 'DELETE' && /^\/cart\/items\/\d+$/.test(path)) {
        const itemId = Number(path.split('/').pop());
        const nextList = items.filter((i) => i.id !== itemId);
        store.carts[uid] = nextList;
        saveStore(store);
        return reply(config, 200, computeCart(nextList));
      }
    }

    // Payments & Orders
    if (method === 'GET' && path === '/payments/gateways') {
      return reply(config, 200, [
        { gateway: 'STRIPE', displayName: 'Stripe (Credit / Debit Card)', publicKey: 'pk_test_demo', sandboxMode: true },
        { gateway: 'RAZORPAY', displayName: 'Razorpay (Cards, UPI, NetBanking)', publicKey: 'rzp_test_demo', sandboxMode: true },
        { gateway: 'PAYPAL', displayName: 'PayPal Checkout', publicKey: 'paypal_sandbox_demo', sandboxMode: true }
      ]);
    }
    if (method === 'POST' && path === '/orders') {
      const uid = user?.id || 2;
      const items = store.carts[uid] || [];
      if (!items.length) return fail(config, 400, 'Your shopping cart is empty.');
      const ship = SHIPPING_OPTIONS.find((s) => s.code === body.shippingMethod) || SHIPPING_OPTIONS[0];
      const subtotal = Number(items.reduce((s, i) => s + i.lineTotal, 0).toFixed(2));
      const newOrder = {
        id: Math.max(0, ...store.orders.map((o) => o.id)) + 1,
        orderNumber: 'SS-DEMO-' + String(Date.now()).slice(-6),
        customerId: uid,
        customerName: user?.fullName || body.shippingName,
        customerEmail: user?.email || 'customer@salessavvy.com',
        status: 'PENDING',
        shippingMethod: ship.code,
        shippingMethodLabel: ship.label,
        subtotal,
        shippingCost: ship.cost,
        totalAmount: Number((subtotal + ship.cost).toFixed(2)),
        shippingName: body.shippingName,
        shippingAddress: body.shippingAddress,
        shippingPhone: body.shippingPhone,
        items,
        payment: null,
        createdAt: new Date().toISOString()
      };
      store.orders.unshift(newOrder);
      store.carts[uid] = [];
      saveStore(store);
      return reply(config, 201, newOrder);
    }
    if (method === 'POST' && path === '/payments/charge') {
      const order = store.orders.find((o) => o.id === Number(body.orderId));
      if (!order) return fail(config, 404, 'Order not found');
      const payment = {
        id: Date.now(),
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName: order.customerName,
        customerEmail: order.customerEmail,
        gateway: body.gateway,
        status: 'COMPLETED',
        transactionId: `demo_tx_${String(Date.now()).slice(-8)}`,
        amount: order.totalAmount,
        currency: 'INR',
        maskedAccount: `${body.gateway} •••• ${body.cardLast4 || '4242'}`,
        createdAt: new Date().toISOString()
      };
      order.payment = payment;
      saveStore(store);
      return reply(config, 200, payment);
    }
    if (method === 'GET' && path === '/orders') {
      return reply(config, 200, store.orders.filter((o) => o.customerId === (user?.id || 2)));
    }
    if (method === 'GET' && path === '/customer/profile') {
      return reply(config, 200, user || store.users[1]);
    }

    // Admin endpoints
    if (method === 'GET' && path === '/admin/reports/sales') {
      const totalRevenue = store.orders.reduce((s, o) => s + (o.status !== 'CANCELLED' ? o.totalAmount : 0), 0);
      const paidRevenue = store.orders.reduce((s, o) => s + (o.payment?.status === 'COMPLETED' ? o.payment.amount : 0), 0);
      return reply(config, 200, {
        totalRevenue,
        paidRevenue,
        totalOrders: store.orders.length,
        pendingOrders: store.orders.filter((o) => o.status === 'PENDING').length,
        approvedOrders: store.orders.filter((o) => o.status === 'APPROVED').length,
        shippedOrders: store.orders.filter((o) => o.status === 'SHIPPED').length,
        deliveredOrders: store.orders.filter((o) => o.status === 'DELIVERED').length,
        cancelledOrders: store.orders.filter((o) => o.status === 'CANCELLED').length,
        totalCustomers: store.users.filter((u) => u.role === 'CUSTOMER').length,
        activeCustomers: store.users.filter((u) => u.role === 'CUSTOMER' && u.active).length,
        activeProducts: store.products.filter((p) => p.active).length,
        lowStockCount: store.products.filter((p) => p.stockQuantity <= 10).length,
        ordersByStatus: {
          PENDING: store.orders.filter((o) => o.status === 'PENDING').length,
          APPROVED: store.orders.filter((o) => o.status === 'APPROVED').length,
          SHIPPED: store.orders.filter((o) => o.status === 'SHIPPED').length,
          DELIVERED: store.orders.filter((o) => o.status === 'DELIVERED').length,
          CANCELLED: store.orders.filter((o) => o.status === 'CANCELLED').length
        },
        revenueByGateway: {
          STRIPE: store.orders.filter((o) => o.payment?.gateway === 'STRIPE').reduce((s, o) => s + o.payment.amount, 0),
          RAZORPAY: store.orders.filter((o) => o.payment?.gateway === 'RAZORPAY').reduce((s, o) => s + o.payment.amount, 0),
          PAYPAL: store.orders.filter((o) => o.payment?.gateway === 'PAYPAL').reduce((s, o) => s + o.payment.amount, 0)
        },
        dailyRevenue: [{ date: new Date().toISOString().slice(0, 10), orderCount: store.orders.length, revenue: totalRevenue }],
        topProducts: store.products.slice(0, 4).map((p) => ({ productId: p.id, productName: p.name, productSku: p.sku, unitsSold: 1, revenue: p.price })),
        lowStockProducts: store.products.filter((p) => p.stockQuantity <= 10)
      });
    }
    if (method === 'GET' && path === '/admin/products') return reply(config, 200, store.products);
    if (method === 'GET' && path === '/admin/categories') return reply(config, 200, store.categories);
    if (method === 'GET' && path === '/admin/orders') return reply(config, 200, store.orders);
    if (method === 'GET' && path === '/admin/payments') return reply(config, 200, store.orders.map((o) => o.payment).filter(Boolean));
    if (method === 'GET' && path === '/admin/users') return reply(config, 200, store.users.map(({ password, ...u }) => u));

    return fail(config, 501, 'Connect a live Spring Boot backend (VITE_API_BASE_URL) for this action.');
  };
}
