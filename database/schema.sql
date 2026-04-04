-- ============================================================
--  BidVault — Auction Platform Database
--  File   : database/schema.sql
--  Run    : mysql -u root -p < database/schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS auction_db
  CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE auction_db;

-- ────────────────────────────────────────────────────────────
-- TABLES
-- ────────────────────────────────────────────────────────────

CREATE TABLE IF NOT EXISTS users (
    id         INT          AUTO_INCREMENT PRIMARY KEY,
    name       VARCHAR(100) NOT NULL,
    email      VARCHAR(150) NOT NULL UNIQUE,
    password   VARCHAR(255) NOT NULL,
    phone      VARCHAR(20)  DEFAULT NULL,
    city       VARCHAR(100) DEFAULT NULL,
    created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS categories (
    id   INT         AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(50) NOT NULL UNIQUE
);

CREATE TABLE IF NOT EXISTS auctions (
    id            INT            AUTO_INCREMENT PRIMARY KEY,
    name          VARCHAR(200)   NOT NULL,
    description   TEXT,
    image         VARCHAR(20)    DEFAULT '🏷️',
    category_id   INT,
    seller_id     INT            DEFAULT NULL,
    start_price   DECIMAL(12,2)  NOT NULL,
    current_price DECIMAL(12,2)  NOT NULL,
    condition_tag VARCHAR(50)    DEFAULT 'Brand New',
    seller_name   VARCHAR(100),
    total_bids    INT            DEFAULT 0,
    status        ENUM('live','ended','upcoming') DEFAULT 'live',
    end_time      DATETIME       NOT NULL,
    created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (category_id) REFERENCES categories(id)
);

-- bids.amount is the canonical column (used by REST API)
CREATE TABLE IF NOT EXISTS bids (
    id         INT           AUTO_INCREMENT PRIMARY KEY,
    auction_id INT           NOT NULL,
    user_id    INT           NOT NULL,
    amount     DECIMAL(12,2) NOT NULL,
    placed_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auction_id) REFERENCES auctions(id),
    FOREIGN KEY (user_id)    REFERENCES users(id)
);

-- live_feed stores every bid event for the real-time feed
CREATE TABLE IF NOT EXISTS live_feed (
    id         INT           AUTO_INCREMENT PRIMARY KEY,
    auction_id INT           NOT NULL,
    user_name  VARCHAR(100)  NOT NULL,
    amount     DECIMAL(12,2) NOT NULL,
    message    TEXT          NOT NULL,
    created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auction_id) REFERENCES auctions(id)
);

CREATE TABLE IF NOT EXISTS owned_items (
    id            INT           AUTO_INCREMENT PRIMARY KEY,
    user_id       INT           NOT NULL,
    auction_id    INT           NOT NULL,
    price_paid    DECIMAL(12,2) NOT NULL,
    purchased_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    status        ENUM('owned','returned','reselling','resold') DEFAULT 'owned',
    resell_price  DECIMAL(12,2) DEFAULT NULL,
    resold_to     VARCHAR(100)  DEFAULT NULL,
    resold_at     DATETIME      DEFAULT NULL,
    return_reason TEXT          DEFAULT NULL,
    FOREIGN KEY (user_id)    REFERENCES users(id),
    FOREIGN KEY (auction_id) REFERENCES auctions(id)
);

-- items table — used by Stripe payment routes
CREATE TABLE IF NOT EXISTS items (
    item_id     INT            AUTO_INCREMENT PRIMARY KEY,
    auction_id  INT,
    name        VARCHAR(200)   NOT NULL,
    description TEXT,
    image       VARCHAR(20)    DEFAULT '🏷️',
    start_price DECIMAL(12,2)  NOT NULL,
    status      VARCHAR(20)    DEFAULT 'active',
    created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (auction_id) REFERENCES auctions(id)
);

CREATE TABLE IF NOT EXISTS payments (
    payment_id            INT           AUTO_INCREMENT PRIMARY KEY,
    user_id               INT           NOT NULL,
    item_id               INT           NOT NULL,
    amount                DECIMAL(10,2) NOT NULL,
    status                VARCHAR(20)   DEFAULT 'pending',
    stripe_payment_intent VARCHAR(100),
    created_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id),
    FOREIGN KEY (item_id) REFERENCES items(item_id)
);

-- ────────────────────────────────────────────────────────────
-- INDEXES
-- ────────────────────────────────────────────────────────────

CREATE INDEX idx_bids_auction    ON bids(auction_id);
CREATE INDEX idx_bids_user       ON bids(user_id);
CREATE INDEX idx_bids_amount     ON bids(amount DESC);
CREATE INDEX idx_feed_auction    ON live_feed(auction_id);
CREATE INDEX idx_feed_created    ON live_feed(created_at DESC);
CREATE INDEX idx_owned_user      ON owned_items(user_id);
CREATE INDEX idx_owned_status    ON owned_items(status);
CREATE INDEX idx_auction_status  ON auctions(status);
CREATE INDEX idx_auction_end     ON auctions(end_time);

-- ────────────────────────────────────────────────────────────
-- SEED — Categories
-- ────────────────────────────────────────────────────────────

INSERT IGNORE INTO categories (name) VALUES
    ('Electronics'),
    ('Jewelry'),
    ('Art'),
    ('Vehicles'),
    ('Others');

-- ────────────────────────────────────────────────────────────
-- SEED — Auctions (matches frontend store.ts exactly)
-- ────────────────────────────────────────────────────────────

INSERT IGNORE INTO auctions
    (id, name, description, image, category_id, start_price, current_price,
     condition_tag, seller_name, total_bids, status, end_time)
VALUES
  (1,'iPhone 15 Pro Max',   '256GB, Natural Titanium, Sealed Box', '📱',1, 50000, 89000, 'Brand New', 'TechStore India',  42,'live', DATE_ADD(NOW(), INTERVAL 5  MINUTE)),
  (2,'Gold Necklace 22K',   '45g, Hallmarked, BIS Certified',      '📿',2,180000,245000, 'Brand New', 'GoldHouse Mumbai', 28,'live', DATE_ADD(NOW(), INTERVAL 10 MINUTE)),
  (3,'MacBook Pro M3',      '14-inch, 16GB RAM, 512GB SSD',        '💻',1,120000,175000, 'Brand New', 'AppleReseller',    67,'live', DATE_ADD(NOW(), INTERVAL 3  MINUTE)),
  (4,'Vintage Rolex Watch', '1985 Datejust, Original Papers',      '⌚',2,250000,320000, 'Pre-owned', 'LuxuryVault',      19,'live', DATE_ADD(NOW(), INTERVAL 15 MINUTE)),
  (5,'Abstract Oil Painting','24x36 inch, Signed by Artist',       '🎨',3, 20000, 45000, 'Original',  'ArtGallery Delhi', 11,'live', DATE_ADD(NOW(), INTERVAL 20 MINUTE)),
  (6,'Royal Enfield Bullet','2022 Model, 5000km, Single Owner',    '🏍️',4,150000,185000, 'Pre-owned', 'BikeWorld',        34,'live', DATE_ADD(NOW(), INTERVAL 8  MINUTE)),
  (7,'Sony PS5 Console',    'Disc Edition, 2 Controllers',         '🎮',1, 40000, 52000, 'Brand New', 'GameZone',         55,'live', DATE_ADD(NOW(), INTERVAL 12 MINUTE)),
  (8,'Diamond Ring',        '1.5 Carat, GIA Certified',            '💍',2,400000,580000, 'Brand New', 'DiamondHouse',     23,'live', DATE_ADD(NOW(), INTERVAL 25 MINUTE));

-- ────────────────────────────────────────────────────────────
-- PROCEDURE — Insert 100 users
-- ────────────────────────────────────────────────────────────

DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS insert_users()
BEGIN
    DECLARE i INT DEFAULT 1;
    WHILE i <= 100 DO
        INSERT IGNORE INTO users (name, email, password)
        VALUES (CONCAT('User',i), CONCAT('user',i,'@mail.com'), 'pass123');
        SET i = i + 1;
    END WHILE;
END$$
DELIMITER ;

CALL insert_users();

-- ────────────────────────────────────────────────────────────
-- PROCEDURE — Insert 200 sample bids
-- ────────────────────────────────────────────────────────────

DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS insert_sample_bids()
BEGIN
    DECLARE i          INT DEFAULT 1;
    DECLARE a_id       INT;
    DECLARE u_id       INT;
    DECLARE base_price DECIMAL(12,2);
    DECLARE bid_amt    DECIMAL(12,2);

    WHILE i <= 200 DO
        SET a_id = (i MOD 8) + 1;
        SET u_id = (i MOD 100) + 1;
        SELECT start_price INTO base_price FROM auctions WHERE id = a_id;
        SET bid_amt = base_price + (i * 500);
        INSERT IGNORE INTO bids (auction_id, user_id, amount)
        VALUES (a_id, u_id, bid_amt);
        SET i = i + 1;
    END WHILE;
END$$
DELIMITER ;

CALL insert_sample_bids();

-- ────────────────────────────────────────────────────────────
-- PROCEDURE — Insert sample live_feed events
-- ────────────────────────────────────────────────────────────

DELIMITER $$
CREATE PROCEDURE IF NOT EXISTS insert_sample_feed()
BEGIN
    DECLARE i    INT DEFAULT 1;
    DECLARE a_id INT;
    DECLARE uname VARCHAR(50);
    DECLARE amt   DECIMAL(12,2);
    DECLARE aname VARCHAR(200);

    WHILE i <= 30 DO
        SET a_id  = (i MOD 8) + 1;
        SET uname = CONCAT('User', (i MOD 100) + 1);
        SET amt   = 50000 + (i * 1000);
        SELECT name INTO aname FROM auctions WHERE id = a_id;
        INSERT INTO live_feed (auction_id, user_name, amount, message)
        VALUES (a_id, uname, amt,
            CONCAT('🔨 ', uname, ' bid ₹', FORMAT(amt,0), ' on ', aname));
        SET i = i + 1;
    END WHILE;
END$$
DELIMITER ;

CALL insert_sample_feed();

-- ────────────────────────────────────────────────────────────
-- VIEWS
-- ────────────────────────────────────────────────────────────

CREATE OR REPLACE VIEW vw_live_auctions AS
SELECT
    a.id, a.name, a.image,
    c.name          AS category,
    a.start_price, a.current_price, a.total_bids,
    a.status, a.end_time,
    COALESCE(u.name,'No bids yet') AS highest_bidder
FROM auctions a
LEFT JOIN categories c ON c.id = a.category_id
LEFT JOIN bids b ON b.id = (
    SELECT id FROM bids WHERE auction_id = a.id ORDER BY amount DESC LIMIT 1
)
LEFT JOIN users u ON u.id = b.user_id
WHERE a.status = 'live';

CREATE OR REPLACE VIEW vw_live_feed AS
SELECT message, user_name, amount, created_at
FROM live_feed
ORDER BY created_at DESC
LIMIT 20;

CREATE OR REPLACE VIEW vw_user_bid_history AS
SELECT b.id, u.name AS bidder, u.email,
       a.name AS auction_name, b.amount, b.placed_at
FROM bids b
JOIN users u    ON u.id = b.user_id
JOIN auctions a ON a.id = b.auction_id
ORDER BY b.placed_at DESC;
