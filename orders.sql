CREATE TABLE IF NOT EXISTS orders (
 id TEXT PRIMARY KEY,
 user_id TEXT NOT NULL,
 product_id INTEGER NOT NULL,
 title TEXT NOT NULL,
 stars INTEGER NOT NULL CHECK(stars>0),
 status TEXT NOT NULL CHECK(status IN ('pending','checkout','paid','refunded')),
 checkout_id TEXT,
 charge_id TEXT UNIQUE,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 paid_at TEXT,
 customer_notified INTEGER NOT NULL DEFAULT 0,
 admin_notified INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS orders_status_paid ON orders(status,paid_at);

CREATE TABLE IF NOT EXISTS order_delivery (
 order_id TEXT PRIMARY KEY REFERENCES orders(id),
 delivered_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS order_channel_events (
 order_id TEXT NOT NULL REFERENCES orders(id),
 event TEXT NOT NULL CHECK(event IN ('paid','delivered','refunded')),
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 sent_at TEXT,
 message_id INTEGER,
 PRIMARY KEY(order_id,event)
);
