// Data Management
let menuItems = [];
let cart = [];
let transactions = [];

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadMenuItems();
    loadCart();
    renderMenu();
    updateCartUI();
    loadCustomQRPreview();
    
    // Initialize default menu items if none exist
    if (menuItems.length === 0) {
        initializeDefaultMenu();
    }
});

// Initialize default menu items
function initializeDefaultMenu() {
    const defaultItems = [
        { id: 1, name: 'Idly', price: 25.00, image: getPlaceholderImage('Idly') },
        { id: 2, name: 'Poori', price: 30.00, image: getPlaceholderImage('Poori') },
        { id: 3, name: 'Coffee', price: 20.00, image: getPlaceholderImage('Coffee') },
        { id: 4, name: 'Dosa', price: 40.00, image: getPlaceholderImage('Dosa') },
        { id: 5, name: 'Vada', price: 25.00, image: getPlaceholderImage('Vada') }
    ];
    
    menuItems = defaultItems;
    saveMenuItems();
    renderMenu();
}

// Placeholder image generator (using data URI)
function getPlaceholderImage(name) {
    // Create a simple colored placeholder
    const colors = {
        'Idly': '#FFE5B4',
        'Poori': '#FFD700',
        'Coffee': '#8B4513',
        'Dosa': '#F4A460',
        'Vada': '#DEB887'
    };
    const color = colors[name] || '#DDD';
    
    // Return a simple SVG as data URI
    const svg = `<svg width="200" height="200" xmlns="http://www.w3.org/2000/svg">
        <rect width="200" height="200" fill="${color}"/>
        <text x="50%" y="50%" font-family="Arial" font-size="24" fill="#666" text-anchor="middle" dominant-baseline="middle">${name}</text>
    </svg>`;
    return 'data:image/svg+xml;base64,' + btoa(svg);
}

// LocalStorage functions
function saveMenuItems() {
    localStorage.setItem('menuItems', JSON.stringify(menuItems));
}

function loadMenuItems() {
    const stored = localStorage.getItem('menuItems');
    if (stored) {
        menuItems = JSON.parse(stored);
    }
}

function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

function loadCart() {
    const stored = localStorage.getItem('cart');
    if (stored) {
        cart = JSON.parse(stored);
    }
}

function saveTransactions() {
    localStorage.setItem('transactions', JSON.stringify(transactions));
}

function loadTransactions() {
    const stored = localStorage.getItem('transactions');
    if (stored) {
        transactions = JSON.parse(stored);
    }
}

// Menu Rendering
function renderMenu() {
    const menuGrid = document.getElementById('menu-grid');
    menuGrid.innerHTML = '';
    
    menuItems.forEach(item => {
        const menuItemDiv = document.createElement('div');
        menuItemDiv.className = 'menu-item';
        menuItemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" class="menu-item-image" onerror="this.src='${getPlaceholderImage(item.name)}'">
            <div class="menu-item-info">
                <div class="menu-item-name">${item.name}</div>
                <div class="menu-item-price">₹${item.price.toFixed(2)}</div>
                <button class="menu-item-btn" onclick="addToCart(${item.id})">Add to Cart</button>
            </div>
        `;
        menuGrid.appendChild(menuItemDiv);
    });
}

function renderAdminMenu() {
    const adminList = document.getElementById('admin-menu-list');
    adminList.innerHTML = '';
    
    menuItems.forEach(item => {
        const itemDiv = document.createElement('div');
        itemDiv.className = 'admin-menu-item';
        itemDiv.innerHTML = `
            <img src="${item.image}" alt="${item.name}" onerror="this.src='${getPlaceholderImage(item.name)}'">
            <div class="admin-menu-item-name">${item.name}</div>
            <div class="admin-menu-item-price">₹${item.price.toFixed(2)}</div>
            <div class="admin-menu-actions">
                <button class="btn btn-primary" onclick="editMenuItem(${item.id})">Edit</button>
                <button class="btn btn-danger" onclick="deleteMenuItem(${item.id})">Delete</button>
            </div>
        `;
        adminList.appendChild(itemDiv);
    });
}

// Cart Functions
function addToCart(itemId) {
    const item = menuItems.find(m => m.id === itemId);
    if (!item) return;
    
    const cartItem = cart.find(c => c.itemId === itemId);
    if (cartItem) {
        cartItem.quantity++;
    } else {
        cart.push({ itemId: itemId, quantity: 1 });
    }
    
    saveCart();
    updateCartUI();
    showNotification(`${item.name} added to cart!`);
}

function updateCartUI() {
    const cartItemsDiv = document.getElementById('cart-items');
    const cartCount = document.getElementById('cart-count');
    const cartTotal = document.getElementById('cart-total');
    
    cartItemsDiv.innerHTML = '';
    
    if (cart.length === 0) {
        cartItemsDiv.innerHTML = '<p style="text-align: center; padding: 2rem; color: #999;">Your cart is empty</p>';
        cartCount.textContent = '0';
        cartTotal.textContent = '0.00';
        return;
    }
    
    let total = 0;
    cart.forEach(cartItem => {
        const item = menuItems.find(m => m.id === cartItem.itemId);
        if (!item) return;
        
        const itemTotal = item.price * cartItem.quantity;
        total += itemTotal;
        
        const cartItemDiv = document.createElement('div');
        cartItemDiv.className = 'cart-item';
        cartItemDiv.innerHTML = `
            <div class="cart-item-info">
                <div class="cart-item-name">${item.name}</div>
                <div class="cart-item-price">₹${item.price.toFixed(2)} × ${cartItem.quantity}</div>
            </div>
            <div class="cart-item-controls">
                <button class="quantity-btn" onclick="updateQuantity(${cartItem.itemId}, -1)">-</button>
                <span class="quantity">${cartItem.quantity}</span>
                <button class="quantity-btn" onclick="updateQuantity(${cartItem.itemId}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${cartItem.itemId})">Remove</button>
            </div>
        `;
        cartItemsDiv.appendChild(cartItemDiv);
    });
    
    cartCount.textContent = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartTotal.textContent = total.toFixed(2);
}

function updateQuantity(itemId, change) {
    const cartItem = cart.find(c => c.itemId === itemId);
    if (!cartItem) return;
    
    cartItem.quantity += change;
    
    if (cartItem.quantity <= 0) {
        removeFromCart(itemId);
        return;
    }
    
    saveCart();
    updateCartUI();
}

function removeFromCart(itemId) {
    cart = cart.filter(c => c.itemId !== itemId);
    saveCart();
    updateCartUI();
    showNotification('Item removed from cart');
}

function clearCart() {
    if (cart.length === 0) {
        showNotification('Cart is already empty');
        return;
    }
    
    if (confirm('Are you sure you want to clear the cart?')) {
        cart = [];
        saveCart();
        updateCartUI();
        showNotification('Cart cleared');
    }
}

// Cart Modal
function toggleCart() {
    const cartModal = document.getElementById('cart-modal');
    cartModal.classList.toggle('active');
}

// Billing Functions
function payNow() {
    if (cart.length === 0) {
        showNotification('Cart is empty');
        return;
    }
    
    const total = calculateTotal();
    const transaction = {
        id: Date.now(),
        date: new Date().toISOString(),
        items: cart.map(cartItem => {
            const item = menuItems.find(m => m.id === cartItem.itemId);
            return {
                name: item.name,
                price: item.price,
                quantity: cartItem.quantity
            };
        }),
        total: total
    };
    
    loadTransactions();
    transactions.push(transaction);
    saveTransactions();
    
    cart = [];
    saveCart();
    updateCartUI();
    toggleCart();
    
    showNotification(`Payment successful! Total: ₹${total.toFixed(2)}`, 'success');
}

function calculateTotal() {
    return cart.reduce((total, cartItem) => {
        const item = menuItems.find(m => m.id === cartItem.itemId);
        return total + (item ? item.price * cartItem.quantity : 0);
    }, 0);
}

function printBill() {
    if (cart.length === 0) {
        showNotification('Cart is empty');
        return;
    }
    
    const billDiv = document.getElementById('print-bill');
    const billDate = document.getElementById('bill-date');
    const billItems = document.getElementById('bill-items');
    const billTotal = document.getElementById('bill-total');
    
    billDate.textContent = new Date().toLocaleString();
    billItems.innerHTML = '';
    
    let total = 0;
    cart.forEach(cartItem => {
        const item = menuItems.find(m => m.id === cartItem.itemId);
        if (!item) return;
        
        const itemTotal = item.price * cartItem.quantity;
        total += itemTotal;
        
        const billItemDiv = document.createElement('div');
        billItemDiv.className = 'bill-item';
        billItemDiv.innerHTML = `
            <div>
                <strong>${item.name}</strong> × ${cartItem.quantity}
            </div>
            <div>₹${itemTotal.toFixed(2)}</div>
        `;
        billItems.appendChild(billItemDiv);
    });
    
    billTotal.textContent = total.toFixed(2);
    
    window.print();
}

// QR Code Payment Functions
let qrCodeInstance = null;

function toggleQRCode() {
    if (cart.length === 0) {
        showNotification('Cart is empty');
        return;
    }
    
    const qrModal = document.getElementById('qr-modal');
    const isActive = qrModal.classList.contains('active');
    const qrButton = event.target;
    
    if (isActive) {
        closeQRCode();
        qrButton.textContent = 'Show QR Code';
    } else {
        showQRCode();
        qrButton.textContent = 'Hide QR Code';
    }
}

function showQRCode() {
    const qrModal = document.getElementById('qr-modal');
    const total = calculateTotal();
    
    // Update total in modal
    document.getElementById('qr-total').textContent = total.toFixed(2);
    
    // Check if custom QR code exists
    const customQR = loadCustomQRCode();
    
    if (customQR) {
        // Show custom QR code
        const customQRDisplay = document.getElementById('custom-qr-display');
        const customQRImage = document.getElementById('custom-qr-image');
        const qrcodeContainer = document.getElementById('qrcode');
        
        customQRImage.src = customQR;
        customQRDisplay.style.display = 'flex';
        qrcodeContainer.style.display = 'none';
    } else {
        // Generate dynamic QR code
        const customQRDisplay = document.getElementById('custom-qr-display');
        const qrcodeContainer = document.getElementById('qrcode');
        
        customQRDisplay.style.display = 'none';
        qrcodeContainer.style.display = 'flex';
        
        // Generate payment data
        const paymentData = {
            amount: total,
            currency: 'INR',
            merchant: 'Restaurant',
            orderId: 'ORD' + Date.now(),
            timestamp: new Date().toISOString(),
            items: cart.map(cartItem => {
                const item = menuItems.find(m => m.id === cartItem.itemId);
                return {
                    name: item ? item.name : '',
                    quantity: cartItem.quantity,
                    price: item ? item.price : 0
                };
            })
        };
        
        // Create payment string (format suitable for payment apps)
        const paymentString = `upi://pay?pa=restaurant@upi&pn=Restaurant&am=${total.toFixed(2)}&cu=INR&tn=Order Payment - ${paymentData.orderId}`;
        
        // Generate QR code
        generateQRCode(paymentString);
    }
    
    qrModal.classList.add('active');
}

function generateQRCode(data) {
    const qrcodeContainer = document.getElementById('qrcode');
    
    // Clear existing QR code
    qrcodeContainer.innerHTML = '';
    
    // Check if QRCode library is loaded
    if (typeof QRCode === 'undefined') {
        qrcodeContainer.innerHTML = '<p style="color: red;">QR Code library failed to load. Please refresh the page.</p>';
        return;
    }
    
    // Generate new QR code
    qrCodeInstance = new QRCode(qrcodeContainer, {
        text: data,
        width: 200,
        height: 200,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.H
    });
}

function closeQRCode() {
    const qrModal = document.getElementById('qr-modal');
    qrModal.classList.remove('active');
    // Update button text
    const qrButton = document.querySelector('.btn-info');
    if (qrButton) {
        qrButton.textContent = 'Show QR Code';
    }
}

function removeQRCode() {
    const qrcodeContainer = document.getElementById('qrcode');
    const customQRDisplay = document.getElementById('custom-qr-display');
    
    qrcodeContainer.innerHTML = '';
    qrcodeContainer.style.display = 'flex';
    customQRDisplay.style.display = 'none';
    qrCodeInstance = null;
    closeQRCode();
    showNotification('QR Code removed', 'success');
    // Update button text
    const qrButton = document.querySelector('.btn-info');
    if (qrButton) {
        qrButton.textContent = 'Show QR Code';
    }
}

// Custom QR Code Management Functions
function uploadCustomQRCode(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    // Validate file type
    if (!file.type.startsWith('image/')) {
        showNotification('Please upload an image file');
        return;
    }
    
    // Validate file size (max 2MB)
    if (file.size > 2 * 1024 * 1024) {
        showNotification('Image size should be less than 2MB');
        return;
    }
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const qrCodeData = e.target.result;
        
        // Save to localStorage
        saveCustomQRCode(qrCodeData);
        
        // Show preview
        const previewDiv = document.getElementById('custom-qr-preview');
        previewDiv.innerHTML = `<img src="${qrCodeData}" alt="Custom QR Code Preview">`;
        
        // Show delete button
        document.getElementById('delete-qr-btn').style.display = 'block';
        
        showNotification('Custom QR Code uploaded successfully!', 'success');
    };
    reader.readAsDataURL(file);
}

function saveCustomQRCode(qrCodeData) {
    localStorage.setItem('customQRCode', qrCodeData);
}

function loadCustomQRCode() {
    return localStorage.getItem('customQRCode');
}

function deleteCustomQRCode() {
    if (!confirm('Are you sure you want to delete the custom QR code?')) {
        return;
    }
    
    localStorage.removeItem('customQRCode');
    
    // Clear preview
    const previewDiv = document.getElementById('custom-qr-preview');
    previewDiv.innerHTML = '';
    
    // Hide delete button
    document.getElementById('delete-qr-btn').style.display = 'none';
    
    // Clear file input
    document.getElementById('custom-qr-upload').value = '';
    
    showNotification('Custom QR Code deleted', 'success');
}

// Load custom QR code preview on page load
function loadCustomQRPreview() {
    const customQR = loadCustomQRCode();
    if (customQR) {
        const previewDiv = document.getElementById('custom-qr-preview');
        previewDiv.innerHTML = `<img src="${customQR}" alt="Custom QR Code Preview">`;
        document.getElementById('delete-qr-btn').style.display = 'block';
    }
}

// Menu CRUD Functions
function openMenuModal() {
    const modal = document.getElementById('menu-modal');
    modal.classList.add('active');
    renderAdminMenu();
    resetForm();
}

function closeMenuModal() {
    const modal = document.getElementById('menu-modal');
    modal.classList.remove('active');
}

function resetForm() {
    document.getElementById('menu-form').reset();
    document.getElementById('item-id').value = '';
    document.getElementById('form-title').textContent = 'Add New Item';
    document.getElementById('image-preview').innerHTML = '';
}

function previewImage(event) {
    const file = event.target.files[0];
    if (!file) return;
    
    const reader = new FileReader();
    reader.onload = function(e) {
        const previewDiv = document.getElementById('image-preview');
        previewDiv.innerHTML = `<img src="${e.target.result}" alt="Preview">`;
    };
    reader.readAsDataURL(file);
}

function saveMenuItem(event) {
    event.preventDefault();
    
    const id = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value;
    const price = parseFloat(document.getElementById('item-price').value);
    const imageInput = document.getElementById('item-image');
    
    let image = '';
    
    if (imageInput.files && imageInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            image = e.target.result;
            saveItem(id, name, price, image);
        };
        reader.readAsDataURL(imageInput.files[0]);
    } else {
        if (id) {
            // Editing existing item, keep existing image if no new image provided
            const existingItem = menuItems.find(m => m.id === parseInt(id));
            image = existingItem ? existingItem.image : getPlaceholderImage(name);
        } else {
            image = getPlaceholderImage(name);
        }
        saveItem(id, name, price, image);
    }
}

function saveItem(id, name, price, image) {
    if (id) {
        // Update existing item
        const index = menuItems.findIndex(m => m.id === parseInt(id));
        if (index !== -1) {
            menuItems[index] = { id: parseInt(id), name, price, image };
        }
    } else {
        // Create new item
        const newId = menuItems.length > 0 ? Math.max(...menuItems.map(m => m.id)) + 1 : 1;
        menuItems.push({ id: newId, name, price, image });
    }
    
    saveMenuItems();
    renderMenu();
    renderAdminMenu();
    resetForm();
    showNotification(id ? 'Menu item updated' : 'Menu item added', 'success');
}

function editMenuItem(id) {
    const item = menuItems.find(m => m.id === id);
    if (!item) return;
    
    document.getElementById('item-id').value = item.id;
    document.getElementById('item-name').value = item.name;
    document.getElementById('item-price').value = item.price;
    document.getElementById('form-title').textContent = 'Edit Item';
    
    const previewDiv = document.getElementById('image-preview');
    previewDiv.innerHTML = `<img src="${item.image}" alt="Preview">`;
    
    // Scroll to form
    document.querySelector('.crud-form').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
}

function deleteMenuItem(id) {
    if (!confirm('Are you sure you want to delete this item?')) return;
    
    // Remove from menu
    menuItems = menuItems.filter(m => m.id !== id);
    saveMenuItems();
    
    // Remove from cart if present
    cart = cart.filter(c => c.itemId !== id);
    saveCart();
    
    renderMenu();
    renderAdminMenu();
    updateCartUI();
    showNotification('Menu item deleted', 'success');
}

// Sales Report Functions
let currentReportType = 'daily';

function openSalesReport() {
    const modal = document.getElementById('sales-modal');
    modal.classList.add('active');
    
    // Set current date as default for daily report
    const now = new Date();
    const dateString = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
    document.getElementById('date-filter').value = dateString;
    
    // Set current month as default for monthly report
    const monthString = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0');
    document.getElementById('month-filter').value = monthString;
    
    // Show daily report by default
    switchReportType('daily');
}

function closeSalesReport() {
    const modal = document.getElementById('sales-modal');
    modal.classList.remove('active');
}

function switchReportType(type) {
    currentReportType = type;
    
    // Update tab buttons
    const tabs = document.querySelectorAll('.tab-btn');
    tabs.forEach(tab => {
        tab.classList.remove('active');
        if ((type === 'daily' && tab.textContent === 'Daily') || 
            (type === 'monthly' && tab.textContent === 'Monthly')) {
            tab.classList.add('active');
        }
    });
    
    // Show/hide filters
    const dailyFilter = document.getElementById('daily-filter');
    const monthlyFilter = document.getElementById('monthly-filter');
    
    if (type === 'daily') {
        dailyFilter.style.display = 'block';
        monthlyFilter.style.display = 'none';
        updateDailySalesReport();
    } else {
        dailyFilter.style.display = 'none';
        monthlyFilter.style.display = 'block';
        updateMonthlySalesReport();
    }
}

function updateDailySalesReport() {
    loadTransactions();
    const dateFilter = document.getElementById('date-filter').value;
    if (!dateFilter) return;
    
    const [year, month, day] = dateFilter.split('-').map(Number);
    const selectedDate = new Date(year, month - 1, day);
    
    // Filter transactions for selected date
    const dayTransactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate.getFullYear() === selectedDate.getFullYear() &&
               transactionDate.getMonth() === selectedDate.getMonth() &&
               transactionDate.getDate() === selectedDate.getDate();
    });
    
    // Calculate totals
    const totalRevenue = dayTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalOrders = dayTransactions.length;
    
    // Calculate top selling items
    const itemSales = {};
    dayTransactions.forEach(t => {
        t.items.forEach(item => {
            if (!itemSales[item.name]) {
                itemSales[item.name] = { quantity: 0, revenue: 0 };
            }
            itemSales[item.name].quantity += item.quantity;
            itemSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    const topItems = Object.entries(itemSales)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    
    // Format date for display
    const displayDate = selectedDate.toLocaleDateString('en-US', { 
        weekday: 'long', 
        year: 'numeric', 
        month: 'long', 
        day: 'numeric' 
    });
    
    // Render report
    const salesContent = document.getElementById('sales-content');
    salesContent.innerHTML = `
        <div class="report-date">
            <h3>${displayDate}</h3>
        </div>
        <div class="sales-summary">
            <div class="sales-card">
                <h3>Total Revenue</h3>
                <div class="value">₹${totalRevenue.toFixed(2)}</div>
            </div>
            <div class="sales-card">
                <h3>Total Orders</h3>
                <div class="value">${totalOrders}</div>
            </div>
            <div class="sales-card">
                <h3>Average Order Value</h3>
                <div class="value">₹${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}</div>
            </div>
        </div>
        <div class="top-items">
            <h3>Top Selling Items</h3>
            ${topItems.length > 0 ? topItems.map(item => `
                <div class="top-item">
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>${item.quantity} sold</small>
                    </div>
                    <div>₹${item.revenue.toFixed(2)}</div>
                </div>
            `).join('') : '<p style="text-align: center; padding: 2rem; color: #999;">No sales data for this day</p>'}
        </div>
    `;
}

function updateMonthlySalesReport() {
    loadTransactions();
    const monthFilter = document.getElementById('month-filter').value;
    if (!monthFilter) return;
    
    const [year, month] = monthFilter.split('-').map(Number);
    
    // Filter transactions for selected month
    const monthTransactions = transactions.filter(t => {
        const date = new Date(t.date);
        return date.getFullYear() === year && date.getMonth() + 1 === month;
    });
    
    // Calculate totals
    const totalRevenue = monthTransactions.reduce((sum, t) => sum + t.total, 0);
    const totalOrders = monthTransactions.length;
    
    // Calculate top selling items
    const itemSales = {};
    monthTransactions.forEach(t => {
        t.items.forEach(item => {
            if (!itemSales[item.name]) {
                itemSales[item.name] = { quantity: 0, revenue: 0 };
            }
            itemSales[item.name].quantity += item.quantity;
            itemSales[item.name].revenue += item.price * item.quantity;
        });
    });
    
    const topItems = Object.entries(itemSales)
        .map(([name, data]) => ({ name, ...data }))
        .sort((a, b) => b.quantity - a.quantity)
        .slice(0, 5);
    
    // Format month for display
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const displayMonth = `${monthNames[month - 1]} ${year}`;
    
    // Render report
    const salesContent = document.getElementById('sales-content');
    salesContent.innerHTML = `
        <div class="report-date">
            <h3>${displayMonth}</h3>
        </div>
        <div class="sales-summary">
            <div class="sales-card">
                <h3>Total Revenue</h3>
                <div class="value">₹${totalRevenue.toFixed(2)}</div>
            </div>
            <div class="sales-card">
                <h3>Total Orders</h3>
                <div class="value">${totalOrders}</div>
            </div>
            <div class="sales-card">
                <h3>Average Order Value</h3>
                <div class="value">₹${totalOrders > 0 ? (totalRevenue / totalOrders).toFixed(2) : '0.00'}</div>
            </div>
        </div>
        <div class="top-items">
            <h3>Top Selling Items</h3>
            ${topItems.length > 0 ? topItems.map(item => `
                <div class="top-item">
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>${item.quantity} sold</small>
                    </div>
                    <div>₹${item.revenue.toFixed(2)}</div>
                </div>
            `).join('') : '<p style="text-align: center; padding: 2rem; color: #999;">No sales data for this month</p>'}
        </div>
    `;
}

// Utility Functions
function showNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${type === 'success' ? '#28a745' : '#667eea'};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 6px rgba(0,0,0,0.1);
        z-index: 10000;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => {
            document.body.removeChild(notification);
        }, 300);
    }, 3000);
}

// Add CSS animations for notifications
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from {
            transform: translateX(400px);
            opacity: 0;
        }
        to {
            transform: translateX(0);
            opacity: 1;
        }
    }
    @keyframes slideOut {
        from {
            transform: translateX(0);
            opacity: 1;
        }
        to {
            transform: translateX(400px);
            opacity: 0;
        }
    }
`;
document.head.appendChild(style);
