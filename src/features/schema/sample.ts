export const sample = `CREATE TABLE customers (
  id UUID PRIMARY KEY,
  name VARCHAR(80),
  email TEXT UNIQUE,
  joined_at TIMESTAMP
);

CREATE TABLE products (
  id UUID PRIMARY KEY,
  title TEXT,
  price NUMERIC,
  stock INT
);

CREATE TABLE orders (
  id UUID PRIMARY KEY,
  customer_id UUID REFERENCES customers(id),
  status TEXT,
  created_at TIMESTAMP
);

CREATE TABLE order_items (
  order_id UUID REFERENCES orders(id),
  product_id UUID REFERENCES products(id),
  quantity INT,
  PRIMARY KEY (order_id, product_id)
);

CREATE TABLE payments (
  id UUID PRIMARY KEY,
  order_id UUID REFERENCES orders(id),
  amount NUMERIC
);`;
