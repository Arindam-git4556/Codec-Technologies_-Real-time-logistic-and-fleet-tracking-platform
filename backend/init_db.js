const { pool } = require('./db');

const initialVehicles = [
  { id: '1', name: 'Truck Alpha', status: 'In Transit', lat: 34.0522, lng: -118.2437, speed: 65, battery: 85 },
  { id: '2', name: 'Van Beta', status: 'Idle', lat: 34.1522, lng: -118.3437, speed: 0, battery: 92 },
  { id: '3', name: 'Truck Gamma', status: 'In Transit', lat: 33.9522, lng: -118.1437, speed: 55, battery: 45 }
];

const initialShipments = [
  { id: 'S1001', origin: 'Los Angeles, CA', destination: 'San Francisco, CA', status: 'On Route', estimatedDelivery: '2026-04-12T14:00:00Z', vehicleId: '1' },
  { id: 'S1002', origin: 'San Diego, CA', destination: 'Los Angeles, CA', status: 'Pending', estimatedDelivery: '2026-04-11T10:00:00Z', vehicleId: '2' },
  { id: 'S1003', origin: 'Phoenix, AZ', destination: 'Las Vegas, NV', status: 'Delivered', estimatedDelivery: '2026-04-09T18:00:00Z', vehicleId: null }
];

async function initializeDatabase() {
  const client = await pool.connect();
  
  try {
    await client.query('BEGIN');
    
    console.log('Drop existing tables if any...');
    await client.query('DROP TABLE IF EXISTS shipments;');
    await client.query('DROP TABLE IF EXISTS vehicles;');

    console.log('Creating vehicles table...');
    await client.query(`
      CREATE TABLE vehicles (
        id VARCHAR(50) PRIMARY KEY,
        name VARCHAR(100) NOT NULL,
        status VARCHAR(50) NOT NULL,
        lat FLOAT NOT NULL,
        lng FLOAT NOT NULL,
        speed INT DEFAULT 0,
        battery INT DEFAULT 100
      );
    `);

    console.log('Creating shipments table...');
    await client.query(`
      CREATE TABLE shipments (
        id VARCHAR(50) PRIMARY KEY,
        origin VARCHAR(255) NOT NULL,
        destination VARCHAR(255) NOT NULL,
        status VARCHAR(50) NOT NULL,
        estimatedDelivery TIMESTAMP,
        vehicleId VARCHAR(50) REFERENCES vehicles(id)
      );
    `);

    // Insert Seed Data
    console.log('Inserting vehicles seed data...');
    for (const v of initialVehicles) {
      await client.query(
        'INSERT INTO vehicles (id, name, status, lat, lng, speed, battery) VALUES ($1, $2, $3, $4, $5, $6, $7)',
        [v.id, v.name, v.status, v.lat, v.lng, v.speed, v.battery]
      );
    }

    console.log('Inserting shipments seed data...');
    for (const s of initialShipments) {
      await client.query(
        'INSERT INTO shipments (id, origin, destination, status, estimatedDelivery, vehicleId) VALUES ($1, $2, $3, $4, $5, $6)',
        [s.id, s.origin, s.destination, s.status, s.estimatedDelivery, s.vehicleId]
      );
    }

    await client.query('COMMIT');
    console.log('Database initialized successfully!');

  } catch (e) {
    await client.query('ROLLBACK');
    console.error('Failed to initialize database: ', e);
  } finally {
    client.release();
    pool.end();
  }
}

initializeDatabase();
