INSERT INTO roles (name, description)
VALUES
('Owner', 'Full access'),
('Manager', 'Manages daily operations'),
('Employee', 'Handles inventory and sales'),
('Viewer', 'Read-only access');

INSERT INTO users (
    firebase_uid,
    email,
    display_name,
    phone
)
VALUES
(
    'firebase_user_001',
    'owner@shelflife.com',
    'Store Owner',
    '9876543210'
),
(
    'firebase_user_002',
    'manager@shelflife.com',
    'Store Manager',
    '9876543211'
);

INSERT INTO stores (
    name,
    store_type,
    address,
    city,
    country,
    timezone,
    currency
)
VALUES
(
    'Fresh Mart',
    'Supermarket',
    'MG Road',
    'Jaipur',
    'India',
    'Asia/Kolkata',
    'INR'
),
(
    'Daily Needs',
    'Convenience Store',
    'Sector 21',
    'Delhi',
    'India',
    'Asia/Kolkata',
    'INR'
);

INSERT INTO categories (
    store_id,
    name,
    description
)
VALUES
(
    '<STORE_ID>',
    'Dairy',
    'Milk and dairy products'
),
(
    '<STORE_ID>',
    'Bakery',
    'Bread and baked goods'
),
(
    '<STORE_ID>',
    'Frozen',
    'Frozen food'
),
(
    '<STORE_ID>',
    'Beverages',
    'Drinks and juices'
);

INSERT INTO products (
    store_id,
    supplier_id,
    category_id,
    sku,
    barcode,
    name,
    unit,
    reorder_point,
    reorder_quantity,
    shelf_life_days
)
VALUES
(
    '<STORE_ID>',
    '<SUPPLIER_ID>',
    '<CATEGORY_ID>',
    'MILK001',
    '8901234567890',
    'Amul Milk',
    'Litre',
    10,
    30,
    7
),
(
    '<STORE_ID>',
    '<SUPPLIER_ID>',
    '<CATEGORY_ID>',
    'BUTTER001',
    '8901234567891',
    'Amul Butter',
    'Packet',
    5,
    20,
    90
);

INSERT INTO inventory_batches (
    store_id,
    product_id,
    batch_number,
    manufacturing_date,
    purchase_date,
    expiry_date,
    initial_quantity,
    remaining_quantity,
    buying_price,
    selling_price
)
VALUES
(
    '<STORE_ID>',
    '<PRODUCT_ID>',
    'MILK-JULY-001',
    '2026-07-01',
    '2026-07-02',
    '2026-07-09',
    50,
    50,
    45.00,
    60.00
),
(
    '<STORE_ID>',
    '<PRODUCT_ID>',
    'MILK-JULY-002',
    '2026-07-05',
    '2026-07-06',
    '2026-07-13',
    30,
    30,
    45.00,
    60.00
);

INSERT INTO sales (
    id,
    store_id,
    sale_number,
    sale_date,
    total_amount,
    payment_method,
    notes
)
VALUES (
    'c8b54a9d-52d6-48c3-b95c-2d7a2a6f1001',
    '11111111-1111-1111-1111-111111111111',
    'SALE-1001',
    CURRENT_TIMESTAMP,
    620.00,
    'UPI',
    'Sample Sale'
);

INSERT INTO sale_items (
    sale_id,
    product_id,
    quantity,
    unit_price,
    total_price
)
VALUES

(
    'c8b54a9d-52d6-48c3-b95c-2d7a2a6f1001',
    '22222222-2222-2222-2222-222222222221',
    2,
    50.00,
    100.00
),

(
    'c8b54a9d-52d6-48c3-b95c-2d7a2a6f1001',
    '22222222-2222-2222-2222-222222222222',
    4,
    130.00,
    520.00
);