const http = require('http');

const BASE_URL = 'http://localhost:3000';
let testsPassed = 0;
let testsFailed = 0;

function makeRequest(method, path, data = null) {
    return new Promise((resolve, reject) => {
        const options = {
            hostname: 'localhost',
            port: 3000,
            path: path,
            method: method,
            headers: {
                'Content-Type': 'application/json'
            }
        };

        const req = http.request(options, (res) => {
            let body = '';
            res.on('data', chunk => body += chunk);
            res.on('end', () => {
                try {
                    const parsed = body ? JSON.parse(body) : null;
                    resolve({ status: res.statusCode, data: parsed });
                } catch (e) {
                    resolve({ status: res.statusCode, data: body });
                }
            });
        });

        req.on('error', reject);

        if (data) {
            req.write(JSON.stringify(data));
        }

        req.end();
    });
}

function assert(condition, testName) {
    if (condition) {
        console.log(`✓ PASS: ${testName}`);
        testsPassed++;
    } else {
        console.log(`✗ FAIL: ${testName}`);
        testsFailed++;
    }
}

async function runTests() {
    console.log('\n=== Running Tests ===\n');

    try {
        // Test 1: Get all products
        console.log('Test 1: GET /api/products');
        const productsRes = await makeRequest('GET', '/api/products');
        assert(productsRes.status === 200, 'Should return 200 status');
        assert(Array.isArray(productsRes.data), 'Should return an array');
        assert(productsRes.data.length > 0, 'Should have at least one product');

        // Test 2: Get all customers
        console.log('\nTest 2: GET /api/customers');
        const customersRes = await makeRequest('GET', '/api/customers');
        assert(customersRes.status === 200, 'Should return 200 status');
        assert(Array.isArray(customersRes.data), 'Should return an array');
        assert(customersRes.data.length > 0, 'Should have at least one customer');

        // Test 3: Create valid order
        console.log('\nTest 3: POST /api/orders (valid order)');
        const orderData = {
            customer_id: 1,
            items: [
                { product_id: 1, quantity: 2 }
            ]
        };
        const createOrderRes = await makeRequest('POST', '/api/orders', orderData);
        assert(createOrderRes.status === 201, 'Should return 201 status');
        assert(createOrderRes.data.id !== undefined, 'Should return order with ID');
        const orderId = createOrderRes.data.id;

        // Test 4: Get all orders
        console.log('\nTest 4: GET /api/orders');
        const ordersRes = await makeRequest('GET', '/api/orders');
        assert(ordersRes.status === 200, 'Should return 200 status');
        assert(Array.isArray(ordersRes.data), 'Should return an array');
        assert(ordersRes.data.length > 0, 'Should have at least one order');

        // Test 5: Get single order
        console.log('\nTest 5: GET /api/orders/:id');
        const singleOrderRes = await makeRequest('GET', `/api/orders/${orderId}`);
        assert(singleOrderRes.status === 200, 'Should return 200 status');
        assert(singleOrderRes.data.id === orderId, 'Should return correct order');
        assert(Array.isArray(singleOrderRes.data.items), 'Should include items array');

        // Test 6: Update order status
        console.log('\nTest 6: PATCH /api/orders/:id (update status)');
        const updateRes = await makeRequest('PATCH', `/api/orders/${orderId}`, { status: 'processing' });
        assert(updateRes.status === 200, 'Should return 200 status');
        assert(updateRes.data.status === 'processing', 'Should update status');

        // Test 7: Invalid order - missing customer
        console.log('\nTest 7: POST /api/orders (invalid - no customer)');
        const invalidOrder1 = {
            items: [{ product_id: 1, quantity: 1 }]
        };
        const invalidRes1 = await makeRequest('POST', '/api/orders', invalidOrder1);
        assert(invalidRes1.status === 400, 'Should return 400 status for invalid order');

        // Test 8: Invalid order - empty items
        console.log('\nTest 8: POST /api/orders (invalid - empty items)');
        const invalidOrder2 = {
            customer_id: 1,
            items: []
        };
        const invalidRes2 = await makeRequest('POST', '/api/orders', invalidOrder2);
        assert(invalidRes2.status === 400, 'Should return 400 status for empty items');

        // Test 9: Invalid status update
        console.log('\nTest 9: PATCH /api/orders/:id (invalid status)');
        const invalidStatusRes = await makeRequest('PATCH', `/api/orders/${orderId}`, { status: 'invalid' });
        assert(invalidStatusRes.status === 400, 'Should return 400 status for invalid status');

        // Test 10: Get non-existent order
        console.log('\nTest 10: GET /api/orders/:id (non-existent)');
        const notFoundRes = await makeRequest('GET', '/api/orders/999999');
        assert(notFoundRes.status === 404, 'Should return 404 status for non-existent order');

    } catch (error) {
        console.error('Test error:', error);
        testsFailed++;
    }

    // Summary
    console.log('\n=== Test Summary ===');
    console.log(`Passed: ${testsPassed}`);
    console.log(`Failed: ${testsFailed}`);
    console.log(`Total: ${testsPassed + testsFailed}`);
    
    if (testsFailed === 0) {
        console.log('\n✓ All tests passed!');
    } else {
        console.log('\n✗ Some tests failed.');
    }

    process.exit(testsFailed > 0 ? 1 : 0);
}

// Run tests
console.log('Make sure the server is running on port 3000...');
setTimeout(runTests, 1000);
