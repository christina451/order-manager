let products = [];
let customers = [];
let orders = [];

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    loadProducts();
    loadCustomers();
    loadOrders();
    
    document.getElementById('order-form').addEventListener('submit', handleOrderSubmit);
});

// Tab switching
function showTab(tabName) {
    const tabs = document.querySelectorAll('.tab');
    const tabContents = document.querySelectorAll('.tab-content');
    
    tabs.forEach(tab => tab.classList.remove('active'));
    tabContents.forEach(content => content.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(`${tabName}-tab`).classList.add('active');
    
    if (tabName === 'orders') {
        loadOrders();
    }
}

// Load products
async function loadProducts() {
    try {
        const response = await fetch('/api/products');
        products = await response.json();
        displayProducts();
        updateProductSelects();
    } catch (error) {
        console.error('Error loading products:', error);
    }
}

// Display products
function displayProducts() {
    const tbody = document.querySelector('#products-table tbody');
    tbody.innerHTML = '';
    
    products.forEach(product => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${product.id}</td>
            <td>${product.name}</td>
            <td>$${parseFloat(product.price).toFixed(2)}</td>
            <td>${product.stock}</td>
        `;
        tbody.appendChild(row);
    });
}

// Load customers
async function loadCustomers() {
    try {
        const response = await fetch('/api/customers');
        customers = await response.json();
        updateCustomerSelect();
    } catch (error) {
        console.error('Error loading customers:', error);
    }
}

// Update customer select
function updateCustomerSelect() {
    const select = document.getElementById('customer-select');
    select.innerHTML = '<option value="">Select a customer</option>';
    
    customers.forEach(customer => {
        const option = document.createElement('option');
        option.value = customer.id;
        option.textContent = `${customer.name} (${customer.email})`;
        select.appendChild(option);
    });
}

// Update product selects
function updateProductSelects() {
    const selects = document.querySelectorAll('.product-select');
    
    selects.forEach(select => {
        const currentValue = select.value;
        select.innerHTML = '<option value="">Select product</option>';
        
        products.forEach(product => {
            const option = document.createElement('option');
            option.value = product.id;
            option.textContent = `${product.name} ($${parseFloat(product.price).toFixed(2)}) - Stock: ${product.stock}`;
            select.appendChild(option);
        });
        
        if (currentValue) {
            select.value = currentValue;
        }
    });
}

// Add order item
function addItem() {
    const container = document.getElementById('order-items');
    const newItem = document.createElement('div');
    newItem.className = 'order-item';
    newItem.innerHTML = `
        <select class="product-select" required>
            <option value="">Select product</option>
        </select>
        <input type="number" class="quantity-input" placeholder="Quantity" min="1" required>
        <button type="button" class="remove-item" onclick="removeItem(this)">Remove</button>
    `;
    container.appendChild(newItem);
    updateProductSelects();
}

// Remove order item
function removeItem(button) {
    const items = document.querySelectorAll('.order-item');
    if (items.length > 1) {
        button.parentElement.remove();
    } else {
        showMessage('At least one item is required', 'error');
    }
}

// Handle order submission
async function handleOrderSubmit(e) {
    e.preventDefault();
    
    const customerId = parseInt(document.getElementById('customer-select').value);
    const items = [];
    
    document.querySelectorAll('.order-item').forEach(item => {
        const productId = parseInt(item.querySelector('.product-select').value);
        const quantity = parseInt(item.querySelector('.quantity-input').value);
        
        if (productId && quantity) {
            items.push({ product_id: productId, quantity });
        }
    });
    
    try {
        const response = await fetch('/api/orders', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ customer_id: customerId, items })
        });
        
        const data = await response.json();
        
        if (response.ok) {
            showMessage('Order created successfully!', 'success');
            document.getElementById('order-form').reset();
            loadProducts();
            loadOrders();
        } else {
            showMessage('Error: ' + data.error, 'error');
        }
    } catch (error) {
        showMessage('Error creating order: ' + error.message, 'error');
    }
}

// Load orders
async function loadOrders() {
    try {
        const response = await fetch('/api/orders');
        orders = await response.json();
        displayOrders();
    } catch (error) {
        console.error('Error loading orders:', error);
    }
}

// Display orders
function displayOrders() {
    const tbody = document.querySelector('#orders-table tbody');
    tbody.innerHTML = '';
    
    orders.forEach(order => {
        const row = document.createElement('tr');
        row.innerHTML = `
            <td>${order.id}</td>
            <td>${order.customer_name}</td>
            <td>$${parseFloat(order.total_amount).toFixed(2)}</td>
            <td><span class="status status-${order.status}">${order.status.toUpperCase()}</span></td>
            <td>${new Date(order.created_at).toLocaleDateString()}</td>
            <td>
                <button class="action-btn view-btn" onclick="viewOrder(${order.id})">View</button>
                <select onchange="updateOrderStatus(${order.id}, this.value)">
                    <option value="">Change Status</option>
                    <option value="pending">Pending</option>
                    <option value="processing">Processing</option>
                    <option value="shipped">Shipped</option>
                    <option value="delivered">Delivered</option>
                    <option value="cancelled">Cancelled</option>
                </select>
            </td>
        `;
        tbody.appendChild(row);
    });
}

// View order details
async function viewOrder(orderId) {
    try {
        const response = await fetch(`/api/orders/${orderId}`);
        const order = await response.json();
        
        let itemsHtml = '<h3>Order Items:</h3><table><tr><th>Product</th><th>Quantity</th><th>Price</th><th>Subtotal</th></tr>';
        order.items.forEach(item => {
            itemsHtml += `
                <tr>
                    <td>${item.product_name}</td>
                    <td>${item.quantity}</td>
                    <td>$${parseFloat(item.price).toFixed(2)}</td>
                    <td>$${(parseFloat(item.price) * item.quantity).toFixed(2)}</td>
                </tr>
            `;
        });
        itemsHtml += '</table>';
        
        document.getElementById('order-details').innerHTML = `
            <div class="detail-group">
                <span class="detail-label">Order ID:</span> ${order.id}
            </div>
            <div class="detail-group">
                <span class="detail-label">Customer:</span> ${order.customer_name} (${order.customer_email})
            </div>
            <div class="detail-group">
                <span class="detail-label">Status:</span> <span class="status status-${order.status}">${order.status.toUpperCase()}</span>
            </div>
            <div class="detail-group">
                <span class="detail-label">Total:</span> $${parseFloat(order.total_amount).toFixed(2)}
            </div>
            <div class="detail-group">
                <span class="detail-label">Created:</span> ${new Date(order.created_at).toLocaleString()}
            </div>
            ${itemsHtml}
        `;
        
        document.getElementById('order-modal').style.display = 'block';
    } catch (error) {
        console.error('Error loading order:', error);
    }
}

// Update order status
async function updateOrderStatus(orderId, newStatus) {
    if (!newStatus) return;
    
    try {
        const response = await fetch(`/api/orders/${orderId}`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ status: newStatus })
        });
        
        if (response.ok) {
            loadOrders();
        } else {
            const data = await response.json();
            alert('Error: ' + data.error);
        }
    } catch (error) {
        alert('Error updating status: ' + error.message);
    }
}

// Close modal
function closeModal() {
    document.getElementById('order-modal').style.display = 'none';
}

// Show message
function showMessage(message, type) {
    const messageDiv = document.getElementById('message');
    messageDiv.textContent = message;
    messageDiv.className = type;
    
    setTimeout(() => {
        messageDiv.textContent = '';
        messageDiv.className = '';
    }, 5000);
}

// Close modal on outside click
window.onclick = function(event) {
    const modal = document.getElementById('order-modal');
    if (event.target === modal) {
        modal.style.display = 'none';
    }
}
