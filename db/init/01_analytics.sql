-- ── Customers ─────────────────────────────────────────────────────────────────
CREATE TABLE customers (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(100) NOT NULL,
    email       VARCHAR(150) UNIQUE NOT NULL,
    country     VARCHAR(60),
    segment     VARCHAR(30) CHECK (segment IN ('consumer', 'business', 'enterprise')),
    created_at  DATE NOT NULL
);

-- ── Products ──────────────────────────────────────────────────────────────────
CREATE TABLE products (
    id          SERIAL PRIMARY KEY,
    name        VARCHAR(150) NOT NULL,
    category    VARCHAR(60),
    price       NUMERIC(10,2) NOT NULL,
    cost        NUMERIC(10,2) NOT NULL,
    stock       INTEGER DEFAULT 0
);

-- ── Orders ────────────────────────────────────────────────────────────────────
CREATE TABLE orders (
    id              SERIAL PRIMARY KEY,
    customer_id     INTEGER REFERENCES customers(id),
    order_date      DATE NOT NULL,
    status          VARCHAR(20) CHECK (status IN ('pending','shipped','delivered','cancelled')),
    total_amount    NUMERIC(12,2) NOT NULL
);

-- ── Order Items ───────────────────────────────────────────────────────────────
CREATE TABLE order_items (
    id          SERIAL PRIMARY KEY,
    order_id    INTEGER REFERENCES orders(id),
    product_id  INTEGER REFERENCES products(id),
    quantity    INTEGER NOT NULL,
    unit_price  NUMERIC(10,2) NOT NULL
);

-- ── Customers seed ────────────────────────────────────────────────────────────
INSERT INTO customers (name, email, country, segment, created_at) VALUES
('Alice Johnson',    'alice@example.com',   'USA',     'consumer',   '2022-01-15'),
('Bob Smith',        'bob@example.com',     'UK',      'business',   '2022-03-22'),
('Carlos Rivera',    'carlos@example.com',  'Mexico',  'consumer',   '2022-05-10'),
('Diana Chen',       'diana@example.com',   'Canada',  'enterprise', '2022-06-01'),
('Ethan Brown',      'ethan@example.com',   'USA',     'business',   '2022-07-19'),
('Fatima Al-Zahra',  'fatima@example.com',  'UAE',     'enterprise', '2022-08-30'),
('George Kim',       'george@example.com',  'Korea',   'consumer',   '2022-09-14'),
('Hannah Müller',    'hannah@example.com',  'Germany', 'business',   '2022-10-05'),
('Ivan Petrov',      'ivan@example.com',    'Russia',  'consumer',   '2023-01-08'),
('Julia Santos',     'julia@example.com',   'Brazil',  'business',   '2023-02-20'),
('Kevin Nguyen',     'kevin@example.com',   'USA',     'consumer',   '2023-03-11'),
('Laura Martinez',   'laura@example.com',   'Spain',   'enterprise', '2023-04-25'),
('Michael O''Brien', 'michael@example.com', 'Ireland', 'business',   '2023-05-17'),
('Nina Patel',       'nina@example.com',    'India',   'consumer',   '2023-06-02'),
('Oscar Wang',       'oscar@example.com',   'China',   'enterprise', '2023-07-29');

-- ── Products seed ────────────────────────────────────────────────────────────
INSERT INTO products (name, category, price, cost, stock) VALUES
('Pro Laptop 15"',         'Electronics',  1299.99,  780.00,  45),
('Wireless Mouse',         'Electronics',    29.99,    8.50, 320),
('Mechanical Keyboard',    'Electronics',    89.99,   35.00, 180),
('4K Monitor 27"',         'Electronics',   449.99,  270.00,  60),
('USB-C Hub 7-in-1',       'Electronics',    49.99,   18.00, 240),
('Standing Desk',          'Furniture',     399.99,  180.00,  30),
('Ergonomic Chair',        'Furniture',     299.99,  140.00,  55),
('Webcam HD 1080p',        'Electronics',    79.99,   32.00, 150),
('Noise Cancelling Headphones', 'Electronics', 199.99, 90.00, 100),
('Desk Lamp LED',          'Furniture',      34.99,   12.00, 200),
('SSD 1TB External',       'Electronics',    89.99,   42.00, 175),
('Notebook Premium A5',    'Stationery',      9.99,    2.50, 500),
('Pen Set (12pc)',          'Stationery',      7.99,    1.80, 800),
('Cable Organiser Kit',    'Accessories',    14.99,    4.00, 350),
('Laptop Backpack',        'Accessories',    59.99,   25.00,  90);

-- ── Orders seed ───────────────────────────────────────────────────────────────
INSERT INTO orders (customer_id, order_date, status, total_amount) VALUES
(1,  '2023-01-10', 'delivered', 1329.98),
(2,  '2023-01-22', 'delivered',  449.99),
(3,  '2023-02-05', 'delivered',   59.97),
(4,  '2023-02-14', 'delivered', 1749.98),
(5,  '2023-03-01', 'delivered',  329.97),
(6,  '2023-03-18', 'delivered', 2099.97),
(7,  '2023-04-02', 'delivered',  119.98),
(8,  '2023-04-20', 'shipped',    699.98),
(9,  '2023-05-05', 'delivered',   89.99),
(10, '2023-05-22', 'delivered',  259.98),
(11, '2023-06-10', 'cancelled',  149.98),
(12, '2023-06-28', 'delivered',  499.98),
(1,  '2023-07-15', 'delivered',   79.99),
(3,  '2023-07-30', 'shipped',    199.99),
(5,  '2023-08-12', 'delivered',  449.99),
(2,  '2023-08-25', 'delivered',  139.98),
(6,  '2023-09-08', 'delivered', 1599.98),
(8,  '2023-09-20', 'delivered',  384.97),
(10, '2023-10-05', 'delivered',   49.99),
(12, '2023-10-18', 'pending',    299.99),
(4,  '2023-11-02', 'delivered', 1049.98),
(7,  '2023-11-15', 'delivered',   44.98),
(9,  '2023-12-01', 'delivered',  179.98),
(11, '2023-12-20', 'delivered',  649.98),
(13, '2024-01-08', 'delivered',  529.98),
(14, '2024-01-25', 'delivered',   97.97),
(15, '2024-02-10', 'delivered', 1299.99),
(1,  '2024-02-28', 'delivered',  449.99),
(3,  '2024-03-15', 'shipped',    139.98),
(5,  '2024-03-28', 'delivered',  289.98);

-- ── Order items seed ─────────────────────────────────────────────────────────
INSERT INTO order_items (order_id, product_id, quantity, unit_price) VALUES
(1,  1, 1, 1299.99), (1,  2, 1, 29.99),
(2,  4, 1,  449.99),
(3,  2, 2,   29.99),
(4,  1, 1, 1299.99), (4,  4, 1, 449.99),
(5,  7, 1,  299.99), (5,  10, 1, 34.99),
(6,  1, 1, 1299.99), (6,  4, 1, 449.99), (6,  9, 1, 199.99),
(7,  3, 1,   89.99), (7,  2, 1, 29.99),
(8,  6, 1,  399.99), (8,  10, 1, 34.99),
(9,  3, 1,   89.99),
(10, 9, 1,  199.99), (10, 2, 2, 29.99),
(11, 8, 1,   79.99), (11, 5, 1, 49.99),
(12, 4, 1,  449.99), (12, 2, 1, 29.99),
(13, 8, 1,   79.99),
(14, 9, 1,  199.99),
(15, 4, 1,  449.99),
(16, 3, 1,   89.99), (16, 2, 1, 29.99),
(17, 1, 1, 1299.99), (17, 7, 1, 299.99),
(18, 7, 1,  299.99), (18, 10, 1, 34.99), (18, 2, 2, 29.99),
(19, 5, 1,   49.99),
(20, 7, 1,  299.99),
(21, 1, 1, 1299.99), (21, 9, 1, 199.99), (21, 2, 1, 29.99),
(22, 2, 1,   29.99), (22, 10, 1, 34.99),
(23, 3, 2,   89.99),
(24, 1, 1, 1299.99), (24, 9, 1, 199.99), (24, 6, 1, 399.99),
(25, 4, 1,  449.99), (25, 9, 1, 199.99),
(26, 12, 3,   9.99), (26, 13, 5, 7.99), (26, 14, 2, 14.99),
(27, 1, 1, 1299.99),
(28, 4, 1,  449.99),
(29, 3, 1,   89.99), (29, 2, 1, 29.99),
(30, 9, 1,  199.99), (30, 3, 1, 89.99);
