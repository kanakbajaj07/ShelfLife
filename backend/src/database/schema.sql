CREATE EXTENSION IF NOT EXISTS "pgcrypto";

CREATE TABLE IF NOT EXISTS roles (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(50) NOT NULL UNIQUE,
    description TEXT,
    permissions JSONB NOT NULL DEFAULT '{}'::jsonb,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    firebase_uid VARCHAR(255) UNIQUE,

    email VARCHAR(255) NOT NULL UNIQUE,

    display_name VARCHAR(100) NOT NULL,

    phone VARCHAR(20),

    avatar_url TEXT,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

ALTER TABLE users
ADD COLUMN store_id UUID REFERENCES stores(id);

ALTER TABLE users
ADD COLUMN role_id UUID REFERENCES roles(id);

CREATE TABLE IF NOT EXISTS stores (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    name VARCHAR(150) NOT NULL,

    store_type VARCHAR(50),

    address TEXT,

    city VARCHAR(100),

    country VARCHAR(100),

    timezone VARCHAR(100),

    currency VARCHAR(20) DEFAULT 'INR',

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,

    parent_category_id UUID REFERENCES categories(id) ON DELETE SET NULL,

    name VARCHAR(100) NOT NULL,

    description TEXT,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS suppliers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,

    name VARCHAR(150) NOT NULL,

    contact_name VARCHAR(100),

    email VARCHAR(255),

    phone VARCHAR(20),

    address TEXT,

    lead_time_days INTEGER DEFAULT 0,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS products (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,

    supplier_id UUID REFERENCES suppliers(id) ON DELETE SET NULL,

    category_id UUID REFERENCES categories(id) ON DELETE SET NULL,

    sku VARCHAR(50) UNIQUE NOT NULL,

    barcode VARCHAR(100),

    name VARCHAR(150) NOT NULL,

    description TEXT,

    unit VARCHAR(20) NOT NULL,

    reorder_point INTEGER DEFAULT 10,

    reorder_quantity INTEGER DEFAULT 20,

    shelf_life_days INTEGER NOT NULL,

    is_perishable BOOLEAN DEFAULT TRUE,

    is_active BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS inventory_batches (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,

    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,

    batch_number VARCHAR(100) NOT NULL,

    manufacturing_date DATE,

    purchase_date DATE NOT NULL,

    expiry_date DATE NOT NULL,

    initial_quantity INTEGER NOT NULL,

    remaining_quantity INTEGER NOT NULL,

    reserved_quantity INTEGER DEFAULT 0,

    buying_price DECIMAL(10,2),

    selling_price DECIMAL(10,2),

    status VARCHAR(30) DEFAULT 'IN_STOCK',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS purchase_orders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    supplier_id UUID NOT NULL REFERENCES suppliers(id) ON DELETE CASCADE,

    order_number VARCHAR(100) UNIQUE NOT NULL,

    order_date DATE NOT NULL,
    expected_delivery_date DATE,

    status VARCHAR(30) DEFAULT 'PENDING',

    total_amount DECIMAL(10,2),

    notes TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS purchase_order_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    purchase_order_id UUID NOT NULL REFERENCES purchase_orders(id) ON DELETE CASCADE,

    product_id UUID NOT NULL REFERENCES products(id),

    quantity INTEGER NOT NULL,

    unit_price DECIMAL(10,2),

    total_price DECIMAL(10,2)
);


CREATE TABLE IF NOT EXISTS stock_movements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    batch_id UUID NOT NULL REFERENCES inventory_batches(id) ON DELETE CASCADE,

    movement_type VARCHAR(30) NOT NULL,

    quantity INTEGER NOT NULL,

    reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS stock_transfers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    batch_id UUID REFERENCES inventory_batches(id),

    from_store_id UUID REFERENCES stores(id),

    to_store_id UUID REFERENCES stores(id),

    quantity INTEGER,

    transfer_date DATE,

    status VARCHAR(30) DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS sales (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,
    user_id UUID REFERENCES users(id) ON DELETE SET NULL,

    sale_number VARCHAR(100) UNIQUE NOT NULL,

    sale_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    subtotal DECIMAL(10,2) NOT NULL,
    discount_amount DECIMAL(10,2) DEFAULT 0,
    tax_amount DECIMAL(10,2) DEFAULT 0,
    total_amount DECIMAL(10,2) NOT NULL,

    payment_method VARCHAR(50),
    status VARCHAR(30) DEFAULT 'COMPLETED',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS sale_items (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    sale_id UUID NOT NULL REFERENCES sales(id) ON DELETE CASCADE,
    inventory_batch_id UUID REFERENCES inventory_batches(id),
    product_id UUID NOT NULL REFERENCES products(id),

    quantity INTEGER NOT NULL,
    unit_price DECIMAL(10,2) NOT NULL,
    discount_percent DECIMAL(5,2) DEFAULT 0,
    line_total DECIMAL(10,2) NOT NULL,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS price_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    product_id UUID NOT NULL REFERENCES products(id) ON DELETE CASCADE,
    inventory_batch_id UUID REFERENCES inventory_batches(id),

    old_price DECIMAL(10,2),
    new_price DECIMAL(10,2),

    change_reason TEXT,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS demand_forecasts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id),
    product_id UUID NOT NULL REFERENCES products(id),

    forecast_date DATE NOT NULL,

    predicted_demand INTEGER NOT NULL,

    lower_bound INTEGER,
    upper_bound INTEGER,

    confidence DECIMAL(5,2),

    model_version VARCHAR(100),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS spoilage_predictions (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    inventory_batch_id UUID NOT NULL REFERENCES inventory_batches(id),

    risk_score DECIMAL(5,2),

    confidence DECIMAL(5,2),

    predicted_spoilage_date DATE,

    prediction_model VARCHAR(100),

    factors JSONB,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id),

    inventory_batch_id UUID REFERENCES inventory_batches(id),

    product_id UUID REFERENCES products(id),

    recommendation_type VARCHAR(50),

    priority VARCHAR(20),

    reason TEXT,

    suggested_action TEXT,

    suggested_discount DECIMAL(5,2),

    confidence DECIMAL(5,2),

    status VARCHAR(30) DEFAULT 'PENDING',

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    applied_at TIMESTAMP,

    expires_at TIMESTAMP
);


CREATE TABLE IF NOT EXISTS notifications (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID REFERENCES users(id),
    store_id UUID REFERENCES stores(id),

    title VARCHAR(200),
    message TEXT,

    type VARCHAR(50),

    reference_id UUID,
    reference_type VARCHAR(50),

    is_read BOOLEAN DEFAULT FALSE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS notification_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    user_id UUID UNIQUE REFERENCES users(id),

    email_enabled BOOLEAN DEFAULT TRUE,
    push_enabled BOOLEAN DEFAULT TRUE,

    low_stock_alerts BOOLEAN DEFAULT TRUE,
    expiry_alerts BOOLEAN DEFAULT TRUE,
    spoilage_alerts BOOLEAN DEFAULT TRUE,
    recommendation_alerts BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS activity_logs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID REFERENCES stores(id),
    user_id UUID REFERENCES users(id),

    action VARCHAR(100),

    entity_type VARCHAR(100),
    entity_id UUID,

    old_values JSONB,
    new_values JSONB,

    ip_address VARCHAR(50),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID REFERENCES stores(id),

    generated_by UUID REFERENCES users(id),

    report_type VARCHAR(100),

    report_name VARCHAR(150),

    parameters JSONB,

    file_url TEXT,

    status VARCHAR(30),

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);


CREATE TABLE IF NOT EXISTS store_memberships (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id),

    user_id UUID NOT NULL REFERENCES users(id),

    role_id UUID NOT NULL REFERENCES roles(id),

    joined_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    is_active BOOLEAN DEFAULT TRUE
);


CREATE TABLE IF NOT EXISTS store_settings (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID UNIQUE NOT NULL REFERENCES stores(id),

    low_stock_threshold INTEGER DEFAULT 10,

    expiry_warning_days INTEGER DEFAULT 7,

    auto_reorder_enabled BOOLEAN DEFAULT FALSE,

    spoilage_alert_enabled BOOLEAN DEFAULT TRUE,

    demand_forecast_enabled BOOLEAN DEFAULT TRUE,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS waste_records (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),

    store_id UUID NOT NULL REFERENCES stores(id) ON DELETE CASCADE,

    batch_id UUID NOT NULL REFERENCES inventory_batches(id) ON DELETE CASCADE,

    quantity INTEGER NOT NULL CHECK (quantity > 0),

    reason VARCHAR(50) NOT NULL,

    cost_loss DECIMAL(10,2),

    notes TEXT,

    disposed_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,

    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- INDEXES

-- Optimizes findAvailableBatches() which uses product_id, store_id, remaining_quantity, status
CREATE INDEX IF NOT EXISTS idx_inventory_batches_store_product ON inventory_batches(store_id, product_id, status);

-- Optimizes dashboard and report queries filtering by store and date
CREATE INDEX IF NOT EXISTS idx_sales_store_date ON sales(store_id, sale_date);

-- Optimizes getSaleById which fetches items by sale_id (Foreign keys are not automatically indexed)
CREATE INDEX IF NOT EXISTS idx_sale_items_sale_id ON sale_items(sale_id);

-- Optimizes reports and dashboard filtering by store and order_date
CREATE INDEX IF NOT EXISTS idx_purchase_orders_store_date ON purchase_orders(store_id, order_date);

-- Optimizes fetching items for a specific purchase order
CREATE INDEX IF NOT EXISTS idx_po_items_po_id ON purchase_order_items(purchase_order_id);

-- Optimizes reports and dashboard filtering by store and disposed_at date
CREATE INDEX IF NOT EXISTS idx_waste_records_store_date ON waste_records(store_id, disposed_at);

-- Optimizes fetching user notifications ordered by date
CREATE INDEX IF NOT EXISTS idx_notifications_user_store_created ON notifications(user_id, store_id, created_at DESC);

-- Optimizes counting unread notifications efficiently
CREATE INDEX IF NOT EXISTS idx_notifications_unread ON notifications(user_id, store_id) WHERE is_read = false;

-- Optimizes fetching history for a specific batch
CREATE INDEX IF NOT EXISTS idx_stock_movements_batch_id ON stock_movements(batch_id);
