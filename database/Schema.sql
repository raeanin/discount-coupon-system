CREATE TABLE coupons (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    price DECIMAL(10,2) NOT NULL,
    discount DECIMAL(5,2) NOT NULL,
    final_price DECIMAL(10,2) NOT NULL,
    expiration_date DATE,
    is_active BOOLEAN DEFAULT TRUE
);