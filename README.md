# 🐾 IntiMascotas – Sistema de Gestión

> Prototipo web desarrollado con HTML5, CSS3 y JavaScript (ES6+) para el Sistema Integral de Gestión de IntiMascotas, tienda de mascotas ubicada en el barrio Robledo, Medellín.

**Materia:** Definición y Análisis de Requisitos  
**Programa:** Diseño y Programación de Soluciones Software como Servicio  
**Institución:** ITM – Instituto Tecnológico Metropolitano  
**Autores:** Liceth Carolina Rodríguez Medrano · Santiago Hernández Betancourt  

---

## 🚀 Ver el prototipo en vivo
👉 [https://santiagohernandezbetancourt-eng.github.io/INTIMASCOTAS/](https://santiagohernandezbetancourt-eng.github.io/INTIMASCOTAS/)

---

## 📁 Estructura del proyecto

```
INTIMASCOTAS/
│
├── index.html    ← Estructura HTML de todas las pantallas
├── styles.css    ← Estilos visuales (colores, layout, componentes)
├── script.js     ← Lógica del negocio en JavaScript
└── README.md     ← Este archivo
```

---

## 🔗 Cómo se enlazan los archivos

### HTML → CSS
Dentro del `<head>` de `index.html`:
```html
<link rel="stylesheet" href="styles.css">
```
Esto le dice al navegador que cargue los estilos del archivo `styles.css`.

### HTML → JavaScript
Al final del `<body>` de `index.html`:
```html
<script src="script.js"></script>
```
Se coloca al final para que el HTML esté completamente cargado antes de ejecutar el JavaScript.

---

## 🖥️ Módulos del prototipo

| Módulo | Descripción |
|--------|-------------|
| 🔐 Login | Autenticación con usuario y contraseña |
| 📊 Dashboard | Métricas del día, alertas de stock y últimas ventas |
| 🛒 Ventas | Catálogo de productos, carrito y registro de venta |
| ✅ Confirmar Venta | Datos del cliente, método de pago y total automático |
| 🚴 Domicilios | Lista de pedidos con estado (Pendiente / En Camino / Entregado) |
| 📦 Inventario | Catálogo con filtros por categoría y alertas de stock |
| 📈 Reportes | Estadísticas de ventas y productos más vendidos |

---

## ⚙️ Tecnologías

- **HTML5** – Estructura semántica de las pantallas
- **CSS3** – Estilos, variables de color, grid, flexbox y animaciones
- **JavaScript ES6+** – Lógica del negocio, carrito, domicilios y reportes

Sin frameworks externos. Sin dependencias. Un solo archivo HTML + CSS + JS.
