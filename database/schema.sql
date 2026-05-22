CREATE DATABASE IF NOT EXISTS ecommerce;
USE ecommerce;

CREATE TABLE users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(100) NOT NULL,
  email VARCHAR(100) UNIQUE NOT NULL,
  password VARCHAR(255) NOT NULL,
  role ENUM('admin', 'user') DEFAULT 'user',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(200) NOT NULL,
  description TEXT,
  price DECIMAL(10,2) NOT NULL,
  stock INT DEFAULT 0,
  image_url VARCHAR(500),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE orders (
  id INT AUTO_INCREMENT PRIMARY KEY,
  user_id INT NOT NULL,
  total DECIMAL(10,2) NOT NULL,
  status ENUM('pending', 'processing', 'shipped', 'delivered', 'cancelled') DEFAULT 'pending',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  FOREIGN KEY (user_id) REFERENCES users(id)
);

CREATE TABLE order_items (
  id INT AUTO_INCREMENT PRIMARY KEY,
  order_id INT NOT NULL,
  product_id INT NOT NULL,
  quantity INT NOT NULL,
  price DECIMAL(10,2) NOT NULL,
  FOREIGN KEY (order_id) REFERENCES orders(id),
  FOREIGN KEY (product_id) REFERENCES products(id)
);

-- Seed admin user (password: admin123)
INSERT INTO users (name, email, password, role) VALUES
('Admin User', 'admin@store.com', '$2b$10$/lmP5KpUm1umFDexeOOgaOeHcn85YeHf1X116o6GPNjMMsZQ2KVBS', 'admin');

-- Seed products
INSERT INTO products (name, description, price, stock, image_url) VALUES
('Wireless Headphones', 'Premium noise-cancelling headphones with 30hr battery life and deep bass', 99.99, 50, 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400&h=400&fit=crop'),
('Mechanical Keyboard', 'RGB backlit mechanical keyboard with tactile switches and aluminum frame', 149.99, 30, 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400&h=400&fit=crop'),
('USB-C Hub', '7-in-1 USB-C multiport adapter with 4K HDMI, PD charging and SD card slot', 49.99, 100, 'https://images.unsplash.com/photo-1625895197185-efcec01cffe0?w=400&h=400&fit=crop'),
('Webcam HD', '1080p HD webcam with built-in microphone and auto light correction', 79.99, 40, 'https://images.unsplash.com/photo-1587826080692-f439cd0b70da?w=400&h=400&fit=crop'),
('Mouse Pad XL', 'Extended gaming mouse pad with non-slip rubber base, 900x400mm', 29.99, 75, 'https://images.unsplash.com/photo-1616763355548-1b606f439f86?w=400&h=400&fit=crop'),
('Smart Watch', 'Fitness tracker with heart rate monitor, GPS and 7-day battery', 199.99, 25, 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&h=400&fit=crop'),
('Laptop Stand', 'Adjustable aluminum laptop stand with ergonomic design for 10-17 inch laptops', 39.99, 60, 'https://images.unsplash.com/photo-1527864550417-7fd91fc51a46?w=400&h=400&fit=crop'),
('Wireless Mouse', 'Ergonomic wireless mouse with silent clicks and 12-month battery life', 34.99, 80, 'https://images.unsplash.com/photo-1527814050087-3793815479db?w=400&h=400&fit=crop'),
('Portable SSD', '1TB portable SSD with USB 3.2 Gen2, read speed up to 1050MB/s', 89.99, 45, 'https://images.unsplash.com/photo-1597872200969-2b65d56bd16b?w=400&h=400&fit=crop'),
('LED Desk Lamp', 'Smart LED desk lamp with wireless charging pad and touch dimmer', 59.99, 55, 'https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=400&h=400&fit=crop'),
('Bluetooth Speaker', '360° surround sound portable speaker, waterproof IPX7, 24hr playtime', 79.99, 35, 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400&h=400&fit=crop'),
('Gaming Headset', '7.1 surround sound gaming headset with noise-cancelling mic and RGB lighting', 119.99, 20, 'https://images.unsplash.com/photo-1599669454699-248893623440?w=400&h=400&fit=crop');
