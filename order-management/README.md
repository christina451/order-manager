# Order Management Web Application

A simple full-stack order management system built with Node.js, Express, PostgreSQL, and vanilla JavaScript.

## Features

- **Product Management**: View available products with pricing and stock levels
- **Customer Management**: Track customer information
- **Order Creation**: Create new orders with multiple products
- **Order Tracking**: View all orders with status updates
- **Status Management**: Update order status (pending, processing, shipped, delivered, cancelled)
- **Data Validation**: Input validation and stock checking
- **Automated Testing**: Test suite to verify functionality

## Tech Stack

- **Backend**: Node.js, Express
- **Database**: PostgreSQL
- **Frontend**: HTML, CSS, JavaScript
- **Version Control**: Git

## Prerequisites

- Node.js (v14 or higher)
- PostgreSQL (v12 or higher)
- Git

## Installation

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd order-management
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Configure database**:
   - Create a PostgreSQL database named `order_management`
   - Update database credentials in `database/config.js`:
     ```javascript
     user: 'your_username',
     password: 'your_password',
     ```

4. **Initialize database**:
   ```bash
   npm run init-db
   ```

5. **Start the server**:
   ```bash
   npm start
   ```

6. **Access the application**:
   Open your browser and navigate to `http://localhost:3000`

## Running Tests

Start the server, then in a new terminal:
```bash
npm test
```

## Git Workflow

### Initial Setup
```bash
git init
git add .
git commit -m "Initial commit: Order management system"
```

### Feature Development Workflow
```bash
# Create a new feature branch
git checkout -b feature/new-feature-name

# Make changes and commit
git add .
git commit -m "Add: description of changes"

# Push to remote
git push origin feature/new-feature-name

# Merge to main (after review)
git checkout main
git merge feature/new-feature-name
```

### Bug Fix Workflow
```bash
# Create a bugfix branch
git checkout -b bugfix/issue-description

# Make fixes and commit
git add .
git commit -m "Fix: description of bug fix"

# Push and merge
git push origin bugfix/issue-description
```

## Project Structure

```
order-management/
├── database/
│   ├── config.js          # Database configuration
│   └── init.js            # Database initialization script
├── public/
│   ├── index.html         # Main HTML page
│   ├── styles.css         # Styling
│   └── script.js          # Frontend JavaScript
├── tests/
│   └── test.js            # Automated tests
├── server.js              # Express server
└── package.json           # Dependencies
```

## API Endpoints

### Products
- `GET /api/products` - Get all products

### Customers
- `GET /api/customers` - Get all customers

### Orders
- `GET /api/orders` - Get all orders
- `GET /api/orders/:id` - Get specific order with items
- `POST /api/orders` - Create new order
- `PATCH /api/orders/:id` - Update order status

## Database Schema

### Tables

**customers**
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- email (VARCHAR UNIQUE)
- created_at (TIMESTAMP)

**products**
- id (SERIAL PRIMARY KEY)
- name (VARCHAR)
- price (DECIMAL)
- stock (INT)
- created_at (TIMESTAMP)

**orders**
- id (SERIAL PRIMARY KEY)
- customer_id (INT FK)
- status (VARCHAR)
- total_amount (DECIMAL)
- created_at (TIMESTAMP)
- updated_at (TIMESTAMP)

**order_items**
- id (SERIAL PRIMARY KEY)
- order_id (INT FK)
- product_id (INT FK)
- quantity (INT)
- price (DECIMAL)
- created_at (TIMESTAMP)

## Features Implemented

✓ Full-stack web application with Node.js/Express backend  
✓ PostgreSQL database with relational schema  
✓ Order creation, retrieval, and status updates  
✓ Product and customer management  
✓ Input validation and error handling  
✓ Stock checking and transaction management  
✓ Automated test suite  
✓ Clean, responsive user interface  
✓ Git version control ready  

## Development

For development with auto-restart:
```bash
npm run dev
```

## License

MIT
