/* ============================================================
   IntiMascotas – Sistema de Gestión
   Archivo:  script.js
   Autores:  Liceth Carolina Rodríguez Medrano
             Santiago Hernández Betancourt

   Este archivo contiene TODA la lógica del sistema:
   - Datos de productos y pedidos (simulan una base de datos)
   - Funciones de navegación entre pantallas
   - Lógica del carrito de ventas
   - Gestión de domicilios y cambio de estado
   - Renderizado dinámico del inventario y reportes
   ============================================================ */


/* ════════════════════════════════════════════════
   1. DATOS INICIALES (simulan base de datos)
════════════════════════════════════════════════ */

const PRODUCTS = [
  { id:1,  name:'Cama Ortopédica Acolchada Grande',         cat:'Accesorios', buy:28000, price:65000,  stock:2,  min:3 },
  { id:2,  name:'Transportadora Rígida',                    cat:'Transporte', buy:45000, price:89990,  stock:0,  min:2 },
  { id:3,  name:'Alimento para Gatos Esterilizados 7.5kg',  cat:'Alimentos',  buy:16000, price:38500,  stock:18, min:5 },
  { id:4,  name:'Rascador Torre con Plataformas',           cat:'Accesorios', buy:22000, price:55000,  stock:5,  min:3 },
  { id:5,  name:'Correa Retráctil 5 metros',                cat:'Accesorios', buy:8000,  price:18500,  stock:8,  min:4 },
  { id:6,  name:'Alimento Premium para Perros Adultos 15kg',cat:'Alimentos',  buy:19000, price:45990,  stock:12, min:5 },
  { id:7,  name:'Pelota Interactiva con Dispensador',       cat:'Juguetes',   buy:12000, price:25980,  stock:6,  min:3 },
  { id:8,  name:'Arena Sanitaria Aglomerante 10kg',         cat:'Higiene',    buy:14000, price:32000,  stock:3,  min:4 },
  { id:9,  name:'Shampoo para Perros Hipoalergénico',       cat:'Higiene',    buy:9500,  price:22500,  stock:9,  min:4 },
  { id:10, name:'Comedero Acero Inoxidable Doble',          cat:'Accesorios', buy:7000,  price:16000,  stock:14, min:5 },
];

// Pedidos de domicilio con datos del cliente, productos y estado
let pedidos = [
  {
    id:1, client:'Ana García', tel:'300-123-4567', barrio:'Robledo',
    dir:'Calle 45 #78-23', status:'pendiente', total:71970,
    products:[
      { name:'Alimento Premium para Perros Adultos 15kg', qty:1, price:45990 },
      { name:'Pelota Interactiva con Dispensador',        qty:2, price:25980 },
    ]
  },
  {
    id:2, client:'Luis Martínez', tel:'310-456-7890', barrio:'Boyacá',
    dir:'Carrera 80 #12-34', status:'pendiente', total:80750,
    products:[
      { name:'Cama Ortopédica Acolchada Grande', qty:1, price:65000 },
      { name:'Correa Retráctil 5 metros',        qty:1, price:15750 },
    ]
  },
  {
    id:3, client:'María López', tel:'320-789-1234', barrio:'Laureles',
    dir:'Calle 33 #66-77', status:'en-camino', total:77000,
    products:[
      { name:'Rascador Torre con Plataformas',          qty:1, price:55000 },
      { name:'Alimento para Gatos Esterilizados 7.5kg', qty:1, price:38500 },
    ]
  },
  {
    id:4, client:'Carlos Rodríguez', tel:'315-321-0987', barrio:'Poblado',
    dir:'Av El Poblado #5-12', status:'entregado', total:58490,
    products:[
      { name:'Arena Sanitaria Aglomerante 10kg',  qty:1, price:32000 },
      { name:'Shampoo para Perros Hipoalergénico',qty:1, price:22500 },
    ]
  },
];

// Estado del carrito: { productoId: cantidad }
let cart = {};

// Ventas registradas en la sesión
let ventas = [];

// Método de pago seleccionado
let selectedPay = 'Efectivo';

// Filtro activo en inventario
let currentFilter = 'Todos';

// Pedido que se está visualizando
let currentPedido = null;

// Contador incremental para número de venta (V-001, V-002...)
let saleCounter = 0;


/* ════════════════════════════════════════════════
   2. UTILIDADES GENERALES
════════════════════════════════════════════════ */

/** Acceso rápido a elemento por ID */
const $ = id => document.getElementById(id);

/**
 * Formatea un número como moneda colombiana
 * Ejemplo: 65000 → "$65.000"
 */
const fmt = n => '$' + n.toLocaleString('es-CO');

/**
 * Muestra una notificación emergente (toast) en pantalla
 * Desaparece automáticamente después de 2.2 segundos
 */
function showToast(msg) {
  const t = $('toast');
  t.textContent = msg;
  t.classList.add('show');
  setTimeout(() => t.classList.remove('show'), 2200);
}

/**
 * Navega a una página específica.
 * Oculta todas las páginas y muestra solo la indicada.
 * Luego llama al renderizador correspondiente.
 */
function goTo(pageId) {
  document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
  $(pageId).classList.add('active');

  // Renderizar contenido según la página destino
  if (pageId === 'page-ventas')     renderProducts();
  if (pageId === 'page-confirm')    renderConfirm();
  if (pageId === 'page-domicilios') renderOrders();
  if (pageId === 'page-dashboard')  renderDashboard();
  if (pageId === 'page-inventario') renderInventario();
  if (pageId === 'page-reportes')   renderReportes();
}

/**
 * Construye la barra de navegación inferior.
 * Marca como activo el botón de la página actual.
 */
function buildNav(containerId, active) {
  const tabs = [
    { id:'page-dashboard',  icon:'📊', label:'Inicio'      },
    { id:'page-ventas',     icon:'🛒', label:'Ventas'      },
    { id:'page-inventario', icon:'📦', label:'Inventario'  },
    { id:'page-domicilios', icon:'🚴', label:'Domicilios'  },
    { id:'page-reportes',   icon:'📈', label:'Reportes'    },
  ];
  $(containerId).innerHTML = tabs.map(t =>
    `<button class="nav-btn ${t.id === active ? 'active' : ''}" onclick="goTo('${t.id}')">
       <span class="nav-icon">${t.icon}</span>${t.label}
     </button>`
  ).join('');
}


/* ════════════════════════════════════════════════
   3. LOGIN Y LOGOUT
════════════════════════════════════════════════ */

/**
 * Valida que los campos no estén vacíos y navega al dashboard.
 * En el sistema real aquí iría una petición HTTP al backend.
 */
function doLogin() {
  const user = $('inp-user').value.trim();
  const pass = $('inp-pass').value.trim();
  if (!user || !pass) {
    showToast('⚠️ Complete los campos');
    return;
  }
  // Construir navegación en todas las páginas antes de ir al dashboard
  ['dashboard','ventas','inventario','domicilios','reportes']
    .forEach(n => buildNav('nav-' + n, 'page-dashboard'));
  goTo('page-dashboard');
}

/** Cierra la sesión y vuelve al login */
function doLogout() {
  goTo('page-login');
}


/* ════════════════════════════════════════════════
   4. DASHBOARD
════════════════════════════════════════════════ */

/**
 * Renderiza el dashboard con métricas en tiempo real.
 * Lee los arrays ventas[], PRODUCTS y pedidos[] para calcular:
 * - Total vendido en el día
 * - Alertas de stock bajo
 * - Historial de últimas ventas
 */
function renderDashboard() {
  buildNav('nav-dashboard', 'page-dashboard');

  const totalHoy   = ventas.reduce((sum, v) => sum + v.total, 0);
  const stockBajos = PRODUCTS.filter(p => p.stock < p.min);
  const pendientes = pedidos.filter(p => p.status === 'pendiente').length;

  let html = `
    <div class="metrics-row">
      <div class="metric-card">
        <div class="metric-label">Ventas hoy</div>
        <div class="metric-value">${fmt(totalHoy)}</div>
        <div class="metric-sub">${ventas.length} transacciones</div>
      </div>
      <div class="metric-card green">
        <div class="metric-label">Productos</div>
        <div class="metric-value">${PRODUCTS.length}</div>
        <div class="metric-sub">en catálogo</div>
      </div>
      <div class="metric-card orange">
        <div class="metric-label">Stock bajo</div>
        <div class="metric-value">${stockBajos.length}</div>
        <div class="metric-sub">alertas activas</div>
      </div>
      <div class="metric-card" style="border-left-color:#1565C0">
        <div class="metric-label">Domicilios</div>
        <div class="metric-value">${pendientes}</div>
        <div class="metric-sub">pendientes hoy</div>
      </div>
    </div>`;

  // Alertas de stock bajo
  if (stockBajos.length > 0) {
    html += `<div class="section-title">⚠️ Alertas de Stock Bajo</div>`;
    stockBajos.forEach(p => {
      html += `
        <div class="alert-card">
          <div>
            <div class="alert-name">${p.name}</div>
            <div class="alert-stock">Stock: ${p.stock} / Mínimo: ${p.min}</div>
          </div>
          <div class="alert-badge">BAJO</div>
        </div>`;
    });
  }

  // Historial de últimas ventas (máx. 5, de más reciente a más antiguo)
  html += `<div class="section-title">🧾 Últimas Ventas</div>`;
  if (ventas.length === 0) {
    html += `<div style="text-align:center;color:var(--gray-400);padding:20px;font-size:13px;">
               Sin ventas registradas hoy
             </div>`;
  } else {
    [...ventas].reverse().slice(0, 5).forEach(v => {
      html += `
        <div class="sale-row">
          <div>
            <div class="sale-num">${v.num}</div>
            <div class="sale-detail">${v.client || 'Sin nombre'} · ${v.pay}</div>
          </div>
          <div class="sale-total">${fmt(v.total)}</div>
        </div>`;
    });
  }

  $('dashboard-content').innerHTML = html;
}


/* ════════════════════════════════════════════════
   5. MÓDULO VENTAS – CARRITO
════════════════════════════════════════════════ */

/** Calcula el total del carrito sumando precio × cantidad de cada producto */
function cartTotal() {
  return Object.entries(cart).reduce((sum, [id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    return sum + (p ? p.price * qty : 0);
  }, 0);
}

/** Cuenta el número total de unidades en el carrito */
function cartCount() {
  return Object.values(cart).reduce((sum, q) => sum + q, 0);
}

/** Actualiza el badge y total en el pie del módulo de ventas */
function updateCartFooter() {
  $('cart-count').textContent     = cartCount();
  $('cart-total-text').textContent = fmt(cartTotal());
}

/** Inicializa el módulo de ventas y renderiza la lista */
function renderProducts() {
  buildNav('nav-ventas', 'page-ventas');
  filterProducts();
}

/**
 * Filtra los productos según el texto en el buscador y
 * los renderiza en el listado de ventas.
 * También refleja la cantidad en el carrito bajo cada producto.
 */
function filterProducts() {
  const query = ($('search-prod').value || '').toLowerCase();
  const list  = PRODUCTS.filter(p => p.name.toLowerCase().includes(query));

  $('products-list').innerHTML = list.map(p => {
    const inCart = cart[p.id] || 0;
    const isLow  = p.stock < p.min;
    return `
      <div class="product-item">
        <div>
          <div class="product-name">${p.name}</div>
          <div class="product-stock ${isLow ? 'low' : ''}">
            Stock: ${p.stock}${inCart ? ` · En carrito: ${inCart}` : ''}
          </div>
          <div class="product-price">${fmt(p.price)}</div>
        </div>
        <button class="btn-add" onclick="addToCart(${p.id})" ${p.stock === 0 ? 'disabled' : ''}>+</button>
      </div>`;
  }).join('');

  updateCartFooter();
}

/**
 * Agrega una unidad del producto al carrito.
 * Valida que no se exceda el stock disponible.
 */
function addToCart(id) {
  const product = PRODUCTS.find(x => x.id == id);
  const current = cart[id] || 0;
  if (current >= product.stock) {
    showToast('⚠️ Stock insuficiente');
    return;
  }
  cart[id] = current + 1;
  filterProducts();
  showToast(`✓ ${product.name.substring(0, 28)}… agregado`);
}


/* ════════════════════════════════════════════════
   6. CONFIRMAR VENTA
════════════════════════════════════════════════ */

/**
 * Renderiza la pantalla de confirmación con:
 * - Items del carrito con controles de cantidad
 * - Formulario del cliente
 * - Total calculado
 */
function renderConfirm() {
  if (!Object.keys(cart).length) {
    goTo('page-ventas');
    return;
  }

  let html = '';
  Object.entries(cart).forEach(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    if (!p) return;
    html += `
      <div class="cart-item-row">
        <button class="btn-trash" onclick="removeFromCart(${id})">🗑</button>
        <div class="cart-item-name">${p.name}</div>
        <div class="qty-ctrl">
          <button class="qty-btn" onclick="changeQty(${id}, -1)">−</button>
          <span class="qty-num">${qty}</span>
          <button class="qty-btn" onclick="changeQty(${id}, +1)">+</button>
        </div>
        <div class="cart-item-price">${fmt(p.price * qty)}</div>
      </div>`;
  });

  $('confirm-products').innerHTML = html;
  $('confirm-total').textContent  = fmt(cartTotal());
}

/**
 * Aumenta o disminuye la cantidad de un producto en el carrito.
 * Si la cantidad llega a 0, elimina el producto del carrito.
 */
function changeQty(id, delta) {
  const p    = PRODUCTS.find(x => x.id == id);
  const cur  = cart[id] || 0;
  const next = cur + delta;
  if (next <= 0) {
    delete cart[id];
  } else if (next > p.stock) {
    showToast('⚠️ Stock insuficiente');
    return;
  } else {
    cart[id] = next;
  }
  renderConfirm();
  updateCartFooter();
}

/** Elimina un producto completo del carrito */
function removeFromCart(id) {
  delete cart[id];
  if (!Object.keys(cart).length) {
    goTo('page-ventas');
    return;
  }
  renderConfirm();
  updateCartFooter();
}

/** Cambia el método de pago seleccionado y actualiza los botones */
function selectPay(method) {
  selectedPay = method;
  ['Efectivo', 'Tarjeta', 'Transferencia'].forEach(m => {
    $('pay-' + m.toLowerCase()).classList.toggle('selected', m === method);
  });
}

/**
 * Registra la venta:
 * 1. Crea el objeto venta con número único (V-001, V-002...)
 * 2. Descuenta el stock de cada producto vendido
 * 3. Guarda la venta en el array ventas[]
 * 4. Limpia el carrito y el formulario
 * 5. Navega al dashboard con los datos actualizados
 */
function registrarVenta() {
  saleCounter++;
  const venta = {
    num:    `V-${String(saleCounter).padStart(3, '0')}`,
    client: $('cl-nombre').value.trim() || 'Sin nombre',
    pay:    selectedPay,
    total:  cartTotal(),
    items:  { ...cart },
    hora:   new Date().toLocaleTimeString('es-CO', { hour:'2-digit', minute:'2-digit' }),
  };

  // Actualizar stock de cada producto vendido
  Object.entries(cart).forEach(([id, qty]) => {
    const p = PRODUCTS.find(x => x.id == id);
    if (p) p.stock = Math.max(0, p.stock - qty);
  });

  ventas.push(venta);
  cart = {};  // Limpiar carrito

  // Limpiar formulario del cliente
  ['cl-nombre','cl-tel','cl-barrio','cl-dir'].forEach(f => $(f).value = '');

  updateCartFooter();
  showToast(`✅ Venta ${venta.num} registrada`);
  goTo('page-dashboard');
}


/* ════════════════════════════════════════════════
   7. DOMICILIOS
════════════════════════════════════════════════ */

/** Renderiza la lista de pedidos del día */
function renderOrders() {
  buildNav('nav-domicilios', 'page-domicilios');
  const pendientes = pedidos.filter(p => p.status === 'pendiente').length;
  $('dom-subtitle').textContent = `Hoy: ${pendientes} pendiente${pendientes !== 1 ? 's' : ''}`;

  $('order-list').innerHTML = pedidos.map(p => `
    <div class="order-card ${p.status}" onclick="openPedido(${p.id})">
      <div class="order-header">
        <div class="order-num">Pedido #${p.id}</div>
        <div class="status-badge ${p.status}">
          <div class="status-dot ${p.status}"></div>
          ${statusLabel(p.status)}
        </div>
      </div>
      <div class="order-client">Cliente: ${p.client}</div>
      <div class="order-address">Barrio: ${p.barrio}</div>
      <div class="order-total">${fmt(p.total)}</div>
    </div>`
  ).join('');
}

/** Convierte el código de estado a texto legible */
function statusLabel(s) {
  const labels = { pendiente:'Pendiente', 'en-camino':'En Camino', entregado:'Entregado' };
  return labels[s] || s;
}

/**
 * Abre el detalle de un pedido:
 * - Muestra información del cliente
 * - Lista los productos del pedido
 * - Permite cambiar el estado
 */
function openPedido(id) {
  currentPedido = pedidos.find(p => p.id === id);
  if (!currentPedido) return;

  $('pedido-title').textContent = `Pedido #${currentPedido.id}`;

  // Sección información del cliente
  $('pedido-client-info').innerHTML = `
    <div class="detail-section-title">Información del Cliente</div>
    <div class="info-row">
      <span class="info-icon">👤</span>
      <div class="info-text"><strong>${currentPedido.client}</strong></div>
    </div>
    <div class="info-row">
      <span class="info-icon">📞</span>
      <div class="info-text">${currentPedido.tel}</div>
    </div>
    <div class="info-row">
      <span class="info-icon">📍</span>
      <div class="info-text">${currentPedido.dir}<br><small>${currentPedido.barrio}</small></div>
    </div>`;

  // Sección productos del pedido
  const prodsHtml = currentPedido.products.map(pr => `
    <div class="detail-product-row">
      <div>
        <div class="detail-prod-name">${pr.name}</div>
        <div class="detail-prod-qty">Cantidad: ${pr.qty}</div>
      </div>
      <div class="detail-prod-price">${fmt(pr.price * pr.qty)}</div>
    </div>`).join('');

  $('pedido-products').innerHTML = `
    <div class="detail-section-title">Productos</div>
    ${prodsHtml}
    <div class="total-bar" style="padding:12px 0 0">
      <div class="total-label">Total</div>
      <div class="total-amount">${fmt(currentPedido.total)}</div>
    </div>`;

  renderStatusOptions();
  goTo('page-pedido');
}

/** Renderiza las opciones de estado del pedido con el estado actual marcado */
function renderStatusOptions() {
  const statuses = ['pendiente', 'en-camino', 'entregado'];
  $('pedido-status-section').innerHTML = `
    <div class="detail-section-title">Estado del Pedido</div>
    <div class="status-options">
      ${statuses.map(s => `
        <div class="status-option ${s} ${currentPedido.status === s ? 'selected' : ''}"
             onclick="updateStatus('${s}')">
          <div class="status-dot ${s}"></div>
          ${statusLabel(s)}
        </div>`).join('')}
    </div>`;
}

/**
 * Actualiza el estado del pedido actual.
 * Flujo: Pendiente → En Camino → Entregado
 */
function updateStatus(newStatus) {
  if (!currentPedido) return;
  currentPedido.status = newStatus;
  renderStatusOptions();
  showToast(`✓ Estado actualizado: ${statusLabel(newStatus)}`);
}


/* ════════════════════════════════════════════════
   8. INVENTARIO
════════════════════════════════════════════════ */

/**
 * Renderiza el módulo de inventario.
 * Muestra chips de filtro por categoría y la lista de productos
 * con su estado visual (Disponible / Stock Bajo / Bajo Encargo).
 */
function renderInventario() {
  buildNav('nav-inventario', 'page-inventario');

  const cats = ['Todos', ...new Set(PRODUCTS.map(p => p.cat))];
  $('inv-filters').innerHTML = cats.map(c =>
    `<button class="filter-chip ${c === currentFilter ? 'active' : ''}"
             onclick="setFilter('${c}')">${c}</button>`
  ).join('');

  const list = currentFilter === 'Todos'
    ? PRODUCTS
    : PRODUCTS.filter(p => p.cat === currentFilter);

  $('inv-table').innerHTML = list.map(p => {
    const estado = p.stock === 0 ? 'encargo' : p.stock < p.min ? 'bajo' : 'disponible';
    const labels = { disponible:'Disponible', bajo:'Stock Bajo', encargo:'Bajo Encargo' };
    return `
      <div class="inv-item">
        <div class="inv-item-header">
          <div class="inv-item-name">${p.name}</div>
          <div class="inv-badge ${estado}">${labels[estado]}</div>
        </div>
        <div class="inv-details">
          <div class="inv-detail-item"><strong>${fmt(p.price)}</strong>Precio venta</div>
          <div class="inv-detail-item"><strong>${p.stock}</strong>Stock actual</div>
          <div class="inv-detail-item"><strong>${p.cat}</strong>Categoría</div>
        </div>
      </div>`;
  }).join('');
}

/** Cambia el filtro de categoría y re-renderiza el inventario */
function setFilter(cat) {
  currentFilter = cat;
  renderInventario();
}


/* ════════════════════════════════════════════════
   9. REPORTES
════════════════════════════════════════════════ */

/**
 * Renderiza el panel de reportes del día.
 * Calcula automáticamente desde los datos de ventas[] y pedidos[]:
 * - Total vendido y promedio por venta
 * - Productos más vendidos (ordenados de mayor a menor)
 * - Resumen de domicilios del día
 */
function renderReportes() {
  buildNav('nav-reportes', 'page-reportes');

  const totalDia  = ventas.reduce((s, v) => s + v.total, 0);
  const numTx     = ventas.length;
  const promedio  = numTx ? Math.round(totalDia / numTx) : 0;
  const entregados = pedidos.filter(p => p.status === 'entregado').length;
  const pendDom   = pedidos.filter(p => p.status === 'pendiente').length;

  // Conteo de unidades por producto vendido
  const sold = {};
  ventas.forEach(v => {
    Object.entries(v.items).forEach(([id, qty]) => {
      sold[id] = (sold[id] || 0) + qty;
    });
  });
  const topProds = Object.entries(sold)
    .sort((a, b) => b[1] - a[1])
    .map(([id, qty]) => ({ name: PRODUCTS.find(p => p.id == id)?.name || '?', qty }));

  $('reportes-content').innerHTML = `
    <div class="report-metrics">
      <div class="report-card full">
        <div class="report-val">${fmt(totalDia)}</div>
        <div class="report-lbl">Total ventas del día</div>
      </div>
      <div class="report-card">
        <div class="report-val">${numTx}</div>
        <div class="report-lbl">Transacciones</div>
      </div>
      <div class="report-card">
        <div class="report-val">${fmt(promedio)}</div>
        <div class="report-lbl">Promedio / venta</div>
      </div>
    </div>

    <div class="section-title">🏆 Productos más vendidos</div>
    <div style="background:white;border-radius:var(--radius);box-shadow:var(--shadow);padding:14px;margin-bottom:14px;">
      ${topProds.length
        ? topProds.map((p, i) => `
            <div class="top-prod-row">
              <div class="top-prod-rank">${i + 1}</div>
              <div class="top-prod-name">${p.name}</div>
              <div class="top-prod-units">${p.qty} ud.</div>
            </div>`).join('')
        : '<div style="text-align:center;color:var(--gray-400);padding:16px;font-size:13px;">Sin ventas registradas aún</div>'
      }
    </div>

    <div class="section-title">🚴 Domicilios del día</div>
    <div class="report-metrics">
      <div class="report-card">
        <div class="report-val" style="color:var(--green)">${entregados}</div>
        <div class="report-lbl">Entregados</div>
      </div>
      <div class="report-card">
        <div class="report-val" style="color:var(--orange)">${pendDom}</div>
        <div class="report-lbl">Pendientes</div>
      </div>
    </div>`;
}
