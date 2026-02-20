const { Pool } = require('pg');
const dotenv = require('dotenv');
dotenv.config({ path: '../.env' }); // Adjust path if needed

const pool = new Pool({
  user: 'postgres',
  host: 'localhost',
  password: '1995',
  port: 5432,
  database: 'postgres' // Connect to default DB to create the new one
});

const createDbAndTables = async () => {
  try {
    const client = await pool.connect();

    // Check if database exists
    const res = await client.query("SELECT 1 FROM pg_database WHERE datname = 'stage_db'");
    if (res.rowCount === 0) {
      console.log('Creating database stage_db...');
      await client.query('CREATE DATABASE stage_db');
    } else {
      console.log('Database stage_db already exists.');
    }
    client.release();

    // Now connect to the new database
    const dbPool = new Pool({
      user: 'postgres',
      host: 'localhost',
      password: '1995',
      port: 5432,
      database: 'stage_db'
    });

    const dbClient = await dbPool.connect();

    console.log('Creating tables...');

    // Users Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS users (
        id SERIAL PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        email VARCHAR(100) UNIQUE NOT NULL,
        password VARCHAR(255) NOT NULL,
        role VARCHAR(20) CHECK (role IN ('student', 'company', 'admin')) NOT NULL,
        preferred_domain VARCHAR(100),
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Ensure preferred_domain exists (in case table already existed)
    await dbClient.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='preferred_domain') THEN 
                    ALTER TABLE users ADD COLUMN preferred_domain VARCHAR(100); 
                END IF; 
            END $$;
        `);

    // Add company profile fields
    await dbClient.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='description') THEN 
                    ALTER TABLE users ADD COLUMN description TEXT; 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='website') THEN 
                    ALTER TABLE users ADD COLUMN website VARCHAR(255); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='phone') THEN 
                    ALTER TABLE users ADD COLUMN phone VARCHAR(50); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address_street') THEN 
                    ALTER TABLE users ADD COLUMN address_street VARCHAR(255); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address_city') THEN 
                    ALTER TABLE users ADD COLUMN address_city VARCHAR(100); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address_postal') THEN 
                    ALTER TABLE users ADD COLUMN address_postal VARCHAR(20); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='address_country') THEN 
                    ALTER TABLE users ADD COLUMN address_country VARCHAR(100); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='latitude') THEN 
                    ALTER TABLE users ADD COLUMN latitude DECIMAL(10, 8); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='longitude') THEN 
                    ALTER TABLE users ADD COLUMN longitude DECIMAL(11, 8); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='logo_url') THEN 
                    ALTER TABLE users ADD COLUMN logo_url VARCHAR(255); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='industry') THEN 
                    ALTER TABLE users ADD COLUMN industry VARCHAR(100); 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='company_size') THEN 
                    ALTER TABLE users ADD COLUMN company_size VARCHAR(50); 
                END IF;
            END $$;
        `);

    // Add is_active field to users
    await dbClient.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='is_active') THEN 
                    ALTER TABLE users ADD COLUMN is_active BOOLEAN DEFAULT TRUE; 
                END IF;
            END $$;
        `);

    // Sessions Table for Activity Tracking
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS sessions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        login_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        last_active_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        user_agent VARCHAR(255),
        ip_address VARCHAR(50)
      );
    `);

    // Notifications Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        message TEXT NOT NULL,
        type VARCHAR(50) NOT NULL,
        related_id INTEGER,
        is_read BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Offers Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS offers (
        id SERIAL PRIMARY KEY,
        title VARCHAR(200) NOT NULL,
        description TEXT NOT NULL,
        type VARCHAR(50) CHECK (type IN ('stage', 'alternance')),
        domain VARCHAR(100),
        duration VARCHAR(50),
        company_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Applications Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS applications (
        id SERIAL PRIMARY KEY,
        student_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        offer_id INTEGER REFERENCES offers(id) ON DELETE CASCADE,
        cv_path VARCHAR(255),
        status VARCHAR(50) DEFAULT 'pending', 
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    console.log('Tables created successfully.');

    // Add subscription fields to users table
    await dbClient.query(`
            DO $$ 
            BEGIN 
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='subscription_status') THEN 
                    ALTER TABLE users ADD COLUMN subscription_status VARCHAR(20) DEFAULT 'trial'; 
                END IF;
                IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='users' AND column_name='subscription_end_date') THEN 
                    ALTER TABLE users ADD COLUMN subscription_end_date TIMESTAMP; 
                END IF;
            END $$;
        `);

    // Subscriptions Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS subscriptions (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        plan_type VARCHAR(20) CHECK (plan_type IN ('student', 'company')) NOT NULL,
        status VARCHAR(20) CHECK (status IN ('active', 'expired', 'cancelled')) DEFAULT 'active',
        start_date TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        end_date TIMESTAMP NOT NULL,
        is_trial BOOLEAN DEFAULT FALSE,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Payments Table
    await dbClient.query(`
      CREATE TABLE IF NOT EXISTS payments (
        id SERIAL PRIMARY KEY,
        user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
        subscription_id INTEGER REFERENCES subscriptions(id) ON DELETE SET NULL,
        amount DECIMAL(10, 3) NOT NULL,
        currency VARCHAR(3) DEFAULT 'TND',
        payment_method VARCHAR(20) CHECK (payment_method IN ('edinar', 'card')) NOT NULL,
        payment_gateway VARCHAR(50),
        transaction_id VARCHAR(255),
        status VARCHAR(20) CHECK (status IN ('pending', 'completed', 'failed', 'refunded')) DEFAULT 'pending',
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);

    // Add plan_type to payments
    await dbClient.query(`
        DO $$ 
        BEGIN 
            IF NOT EXISTS (SELECT 1 FROM information_schema.columns WHERE table_name='payments' AND column_name='plan_type') THEN 
                ALTER TABLE payments ADD COLUMN plan_type VARCHAR(50); 
            END IF;
        END $$;
    `);

    // Update subscriptions plan_type check constraint
    // We need to drop the existing constraint and add a new one, or just drop it.
    // Finding the constraint name is tricky, usually it's subscriptions_plan_type_check.
    await dbClient.query(`
        DO $$
        BEGIN
            IF EXISTS (SELECT 1 FROM pg_constraint WHERE conname = 'subscriptions_plan_type_check') THEN
                ALTER TABLE subscriptions DROP CONSTRAINT subscriptions_plan_type_check;
            END IF;
        END $$;
    `);

    console.log('Subscription and payment tables created successfully.');
    dbClient.release();
    await dbPool.end();
    await pool.end();

  } catch (err) {
    console.error('Error initializing database:', err);
    await pool.end();
  }
};

createDbAndTables();
