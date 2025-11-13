# Restaurant Website with CRUD and Billing System

A fully functional restaurant website with menu management, shopping cart, billing system, and sales reporting features.

## Features

### Menu Display
- Display menu items with images, names, and prices
- Add items to cart with a single click
- Responsive grid layout

### CRUD Operations (Menu Management)
- **Create**: Add new menu items with name, price, and image upload
- **Read**: View all menu items in admin panel
- **Update**: Edit existing menu items
- **Delete**: Remove menu items
- Images stored as base64 in localStorage

### Shopping Cart
- View selected items with quantities
- Increase/decrease quantity
- Remove items from cart
- Real-time total calculation
- Clear cart functionality

### Billing Features
- **Pay Now**: Process payment, save transaction, and clear cart
- **Print Bill**: Generate printable bill with itemized list
- **Clear Cart**: Remove all items from cart
- Transaction history stored in localStorage

### Monthly Sales Report
- Display sales summary for selected month
- Shows total revenue, number of orders, and average order value
- Top 5 selling items with quantities and revenue
- Filter by month

### Responsive Design
- Mobile-first approach
- Fully responsive for mobile, tablet, and desktop
- Touch-friendly buttons and interactions

## Default Menu Items
- Idly - ₹25.00
- Poori - ₹30.00
- Coffee - ₹20.00
- Dosa - ₹40.00
- Vada - ₹25.00

## Technology Stack
- HTML5
- CSS3 (with Flexbox and Grid)
- JavaScript (ES6+)
- localStorage for data persistence

## How to Use

1. Open `index.html` in a web browser
2. Browse menu items and add them to cart
3. Click "Cart" button to view cart and manage items
4. Use "Manage Menu" to add, edit, or delete menu items
5. Use "Sales Report" to view monthly sales statistics
6. Click "Pay Now" to complete a transaction
7. Click "Print Bill" to print the current cart as a bill

## Data Storage

All data is stored in browser's localStorage:
- `menuItems`: Menu items with images (base64)
- `cart`: Current shopping cart
- `transactions`: All completed orders for sales reporting

## Browser Compatibility

Works on all modern browsers that support:
- ES6 JavaScript
- localStorage API
- CSS Grid and Flexbox
- FileReader API (for image uploads)

## Notes

- Images are stored as base64 strings in localStorage (limited storage capacity)
- All data is stored locally in the browser
- Clearing browser data will remove all stored information

