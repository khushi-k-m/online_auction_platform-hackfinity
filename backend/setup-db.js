require('dotenv').config();
const mysql = require('mysql2/promise');

async function setup() {
  console.log('============================================');
  console.log(' BidVault Database Setup');
  console.log('============================================\n');

  const conn = await mysql.createConnection({
    host:               process.env.DB_HOST     || 'localhost',
    user:               process.env.DB_USER     || 'root',
    password:           process.env.DB_PASSWORD || '',
    multipleStatements: true,
  });

  console.log('✅ Connected to MySQL');

  await conn.query('CREATE DATABASE IF NOT EXISTS auction_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci');
  await conn.query('USE auction_db');
  console.log('✅ Database auction_db selected\n');

  const tables = [
    `CREATE TABLE IF NOT EXISTS users (
      id         INT          AUTO_INCREMENT PRIMARY KEY,
      name       VARCHAR(100) NOT NULL,
      email      VARCHAR(150) NOT NULL UNIQUE,
      password   VARCHAR(255) NOT NULL,
      phone      VARCHAR(20)  DEFAULT NULL,
      city       VARCHAR(100) DEFAULT NULL,
      created_at TIMESTAMP    DEFAULT CURRENT_TIMESTAMP
    )`,
    `CREATE TABLE IF NOT EXISTS categories (
      id   INT         AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(50) NOT NULL UNIQUE
    )`,
    `CREATE TABLE IF NOT EXISTS auctions (
      id            INT            AUTO_INCREMENT PRIMARY KEY,
      name          VARCHAR(200)   NOT NULL,
      description   TEXT,
      image         VARCHAR(20)    DEFAULT '🏷️',
      category_id   INT,
      start_price   DECIMAL(12,2)  NOT NULL,
      current_price DECIMAL(12,2)  NOT NULL,
      condition_tag VARCHAR(50)    DEFAULT 'Brand New',
      seller_name   VARCHAR(100),
      total_bids    INT            DEFAULT 0,
      status        ENUM('live','ended','upcoming') DEFAULT 'live',
      end_time      DATETIME       NOT NULL,
      created_at    TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (category_id) REFERENCES categories(id)
    )`,
    `CREATE TABLE IF NOT EXISTS bids (
      id         INT           AUTO_INCREMENT PRIMARY KEY,
      auction_id INT           NOT NULL,
      user_id    INT           NOT NULL,
      amount     DECIMAL(12,2) NOT NULL,
      placed_at  TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (auction_id) REFERENCES auctions(id),
      FOREIGN KEY (user_id)    REFERENCES users(id)
    )`,
    `CREATE TABLE IF NOT EXISTS live_feed (
      id         INT           AUTO_INCREMENT PRIMARY KEY,
      auction_id INT           NOT NULL,
      user_name  VARCHAR(100)  NOT NULL,
      amount     DECIMAL(12,2) NOT NULL,
      message    TEXT          NOT NULL,
      created_at TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (auction_id) REFERENCES auctions(id)
    )`,
    `CREATE TABLE IF NOT EXISTS owned_items (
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
    )`,
    `CREATE TABLE IF NOT EXISTS items (
      item_id     INT            AUTO_INCREMENT PRIMARY KEY,
      auction_id  INT,
      name        VARCHAR(200)   NOT NULL,
      description TEXT,
      image       VARCHAR(20)    DEFAULT '🏷️',
      start_price DECIMAL(12,2)  NOT NULL,
      status      VARCHAR(20)    DEFAULT 'active',
      created_at  TIMESTAMP      DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (auction_id) REFERENCES auctions(id)
    )`,
    `CREATE TABLE IF NOT EXISTS payments (
      payment_id            INT           AUTO_INCREMENT PRIMARY KEY,
      user_id               INT           NOT NULL,
      item_id               INT           NOT NULL,
      amount                DECIMAL(10,2) NOT NULL,
      status                VARCHAR(20)   DEFAULT 'pending',
      stripe_payment_intent VARCHAR(100),
      created_at            TIMESTAMP     DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id),
      FOREIGN KEY (item_id) REFERENCES items(item_id)
    )`,
  ];

  for (const sql of tables) {
    const name = sql.match(/CREATE TABLE IF NOT EXISTS (\w+)/)[1];
    try {
      await conn.query(sql);
      console.log(`  ✅ Table: ${name}`);
    } catch (e) {
      console.log(`  ⚠  Table ${name}: ${e.message.slice(0, 60)}`);
    }
  }

  // seed categories
  await conn.query(`INSERT IGNORE INTO categories (name) VALUES ('Electronics'),('Jewelry'),('Art'),('Vehicles'),('Others')`);
  console.log('  ✅ Categories seeded');

  // seed auctions
  await conn.query(`
    INSERT IGNORE INTO auctions (id,name,description,image,category_id,start_price,current_price,condition_tag,seller_name,total_bids,status,end_time) VALUES
    (1,'iPhone 15 Pro Max','256GB, Natural Titanium, Sealed Box','📱',1,50000,89000,'Brand New','TechStore India',42,'live',DATE_ADD(NOW(),INTERVAL 5 MINUTE)),
    (2,'Gold Necklace 22K','45g, Hallmarked, BIS Certified','📿',2,180000,245000,'Brand New','GoldHouse Mumbai',28,'live',DATE_ADD(NOW(),INTERVAL 10 MINUTE)),
    (3,'MacBook Pro M3','14-inch, 16GB RAM, 512GB SSD','💻',1,120000,175000,'Brand New','AppleReseller',67,'live',DATE_ADD(NOW(),INTERVAL 3 MINUTE)),
    (4,'Vintage Rolex Watch','1985 Datejust, Original Papers','⌚',2,250000,320000,'Pre-owned','LuxuryVault',19,'live',DATE_ADD(NOW(),INTERVAL 15 MINUTE)),
    (5,'Abstract Oil Painting','24x36 inch, Signed by Artist','🎨',3,20000,45000,'Original','ArtGallery Delhi',11,'live',DATE_ADD(NOW(),INTERVAL 20 MINUTE)),
    (6,'Royal Enfield Bullet','2022 Model, 5000km, Single Owner','🏍️',4,150000,185000,'Pre-owned','BikeWorld',34,'live',DATE_ADD(NOW(),INTERVAL 8 MINUTE)),
    (7,'Sony PS5 Console','Disc Edition, 2 Controllers','🎮',1,40000,52000,'Brand New','GameZone',55,'live',DATE_ADD(NOW(),INTERVAL 12 MINUTE)),
    (8,'Diamond Ring','1.5 Carat, GIA Certified','💍',2,400000,580000,'Brand New','DiamondHouse',23,'live',DATE_ADD(NOW(),INTERVAL 25 MINUTE))
  `);
  console.log('  ✅ Auctions seeded (8 items)');

  // seed 100 users
  const userVals = Array.from({length:100},(_,i)=>
    `('User${i+1}','user${i+1}@mail.com','pass123')`
  ).join(',');
  await conn.query(`INSERT IGNORE INTO users (name,email,password) VALUES ${userVals}`);
  console.log('  ✅ 100 users seeded');

  // seed 200 bids
  const [auctions] = await conn.query('SELECT id, start_price FROM auctions');
  const bidVals = [];
  for (let i = 1; i <= 200; i++) {
    const a = auctions[(i % 8)];
    const uid = (i % 100) + 1;
    const amt = Number(a.start_price) + (i * 500);
    bidVals.push(`(${a.id},${uid},${amt})`);
  }
  await conn.query(`INSERT IGNORE INTO bids (auction_id,user_id,amount) VALUES ${bidVals.join(',')}`);
  console.log('  ✅ 200 sample bids seeded');

  // seed 30 live_feed events
  const feedVals = [];
  for (let i = 1; i <= 30; i++) {
    const a = auctions[(i % 8)];
    const uname = `User${(i % 100) + 1}`;
    const amt = 50000 + (i * 1000);
    const msg = `🔨 ${uname} bid ₹${amt.toLocaleString('en-IN')} on ${a.name}`;
    feedVals.push(`(${a.id},'${uname}',${amt},'${msg.replace(/'/g,"''")}')`);
  }
  await conn.query(`INSERT INTO live_feed (auction_id,user_name,amount,message) VALUES ${feedVals.join(',')}`);
  console.log('  ✅ 30 live feed events seeded');

  await conn.end();

  console.log('\n============================================');
  console.log(' ✅ auction_db is fully ready!');
  console.log('============================================');
  console.log('\nStart the backend:');
  console.log('  cd backend && npm start\n');
}

setup().catch(err => {
  console.error('\n❌ Setup failed:', err.message);
  process.exit(1);
});
