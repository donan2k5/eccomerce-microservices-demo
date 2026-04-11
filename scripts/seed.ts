/**
 * Seed script — inserts products + inventory into local DBs, then busts Redis cache.
 * Run: npx ts-node -r tsconfig-paths/register scripts/seed.ts
 */
import { Client } from 'pg';
import Redis from 'ioredis';

const DB_CONFIG = {
  host:     process.env.DB_HOST     || 'localhost',
  port:     parseInt(process.env.DB_PORT || '5432', 10),
  user:     process.env.DB_USER     || 'postgres',
  password: process.env.DB_PASS     || 'postgres',
};

const PRODUCTS = [
  {
    name: 'iPhone 15 Pro',
    description: 'Apple iPhone 15 Pro 256GB — Titanium chassis, A17 Pro chip, 48MP camera system.',
    price: 999.00,
    imageUrl: ''
  },
  {
    name: 'Samsung Galaxy S24 Ultra',
    description: 'Snapdragon 8 Gen 3, 200MP quad camera, S-Pen included, 5000mAh battery.',
    price: 1199.00,
    imageUrl: ''
  },
  {
    name: 'MacBook Air M3',
    description: '13-inch, Apple M3 chip, 8GB RAM, 256GB SSD. Fanless, all-day battery.',
    price: 1099.00,
    imageUrl: ''
  },
  {
    name: 'Sony WH-1000XM5',
    description: 'Industry-leading noise cancellation headphones. 30-hour battery, multipoint connect.',
    price: 349.00,
    imageUrl: ''
  },
  {
    name: 'Apple Watch Series 9',
    description: 'GPS + Cellular, 45mm Midnight Aluminium. Double tap gesture, Siri on device.',
    price: 429.00,
    imageUrl: ''
  },
  {
    name: 'Nike Air Max 270',
    description: 'Breathable mesh upper, full-length Air sole for all-day comfort. Sizes 39-45.',
    price: 150.00,
    imageUrl: ''
  },
  {
    name: 'Adidas Ultraboost 22',
    description: 'BOOST midsole, Primeknit+ upper, Continental rubber outsole. Running & lifestyle.',
    price: 180.00,
    imageUrl: ''
  },
  {
    name: 'JBL Flip 6',
    description: 'Portable Bluetooth speaker, IP67 waterproof, 12h playtime, PartyBoost.',
    price: 99.00,
    imageUrl: ''
  },
  {
    name: 'Logitech MX Master 3S',
    description: '8K DPI sensor, MagSpeed scroll wheel, Bluetooth + USB-C, silent clicks.',
    price: 99.00,
    imageUrl: ''
  },
  {
    name: 'Keychron K2 Pro',
    description: 'Compact 75% mechanical keyboard, hot-swap, Gateron G Pro Red switches, RGB backlight.',
    price: 99.00,
    imageUrl: ''
  },
];

// Each product gets this stock quantity
const DEFAULT_STOCK = 50;

async function seedProducts(): Promise<{ id: string; name: string }[]> {
  const client = new Client({ ...DB_CONFIG, database: 'products_db' });
  await client.connect();

  const inserted: { id: string; name: string }[] = [];

  for (const p of PRODUCTS) {
    // Skip if already exists by name
    const existing = await client.query<{ id: string }>(
      'SELECT id FROM products WHERE name = $1',
      [p.name]
    );

    if (existing.rows.length > 0) {
      console.log(`  [skip] ${p.name} (already exists, id=${existing.rows[0].id})`);
      inserted.push({ id: existing.rows[0].id, name: p.name });
      continue;
    }

    const res = await client.query<{ id: string }>(
      `INSERT INTO products (id, name, description, price, "imageUrl", "createdAt")
       VALUES (gen_random_uuid(), $1, $2, $3, $4, NOW())
       RETURNING id`,
      [p.name, p.description, p.price, p.imageUrl]
    );
    const id = res.rows[0].id;
    inserted.push({ id, name: p.name });
    console.log(`  [ok] ${p.name} — $${p.price} (id=${id})`);
  }

  await client.end();
  return inserted;
}

async function seedInventory(products: { id: string; name: string }[]): Promise<void> {
  const client = new Client({ ...DB_CONFIG, database: 'inventory_db' });
  await client.connect();

  for (const p of products) {
    const existing = await client.query(
      'SELECT id FROM inventory WHERE "productId" = $1',
      [p.id]
    );

    if (existing.rows.length > 0) {
      console.log(`  [skip] inventory for ${p.name}`);
      continue;
    }

    await client.query(
      `INSERT INTO inventory (id, "productId", quantity)
       VALUES (gen_random_uuid(), $1, $2)`,
      [p.id, DEFAULT_STOCK]
    );
    console.log(`  [ok] inventory ${p.name} — qty=${DEFAULT_STOCK}`);
  }

  await client.end();
}

async function bustRedisCache(): Promise<void> {
  const redis = new Redis({
    host: process.env.REDIS_HOST || 'localhost',
    port: parseInt(process.env.REDIS_PORT || '6379', 10),
  });

  try {
    const deleted = await redis.del('products:all');
    if (deleted) {
      console.log('  [ok] Redis key "products:all" deleted — product-service will re-read from DB');
    } else {
      console.log('  [skip] Redis key "products:all" did not exist');
    }
    // Also delete any individual product cache keys
    const keys = await redis.keys('products:*');
    if (keys.length > 0) {
      await redis.del(...keys);
      console.log(`  [ok] Deleted ${keys.length} Redis product cache keys`);
    }
  } finally {
    await redis.quit();
  }
}

async function main() {
  console.log('\n=== Seeding products_db ===');
  const products = await seedProducts();

  console.log('\n=== Seeding inventory_db ===');
  await seedInventory(products);

  console.log('\n=== Busting Redis cache ===');
  await bustRedisCache();

  console.log('\n✓ Seed complete.\n');
}

main().catch((err) => {
  console.error('Seed failed:', err);
  process.exit(1);
});
