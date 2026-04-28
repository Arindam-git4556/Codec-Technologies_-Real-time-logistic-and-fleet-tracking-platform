const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST']
  }
});

app.use(cors());
app.use(express.json());

const { query } = require('./db');

// API Routes
app.get('/api/vehicles', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM vehicles');
    // Map to old structure format
    const vehiclesData = rows.map(r => ({
      id: r.id, name: r.name, status: r.status, speed: r.speed, battery: r.battery,
      location: { lat: r.lat, lng: r.lng }
    }));
    res.json(vehiclesData);
  } catch(e) {
    console.error(e);
    res.status(500).send('DB Error');
  }
});

app.get('/api/shipments', async (req, res) => {
  try {
    const { rows } = await query('SELECT * FROM shipments');
    // Ensure estimatedDelivery format is preserved 
    const mapped = rows.map(r => ({...r, vehicleId: r.vehicleid })); 
    res.json(mapped);
  } catch(e) {
    console.error(e);
    res.status(500).send('DB Error');
  }
});

const analytics = {
  totalDeliveries: 1240,
  activeVehicles: 2,
  onTimeRate: '98%',
  totalDistance: '15,420 km'
};

app.get('/api/analytics', async (req, res) => {
  // In a real app we'd query aggregate metrics from shipment history
  res.json(analytics);
});

// Socket.io for Live Tracking Connection
io.on('connection', async (socket) => {
  console.log('Client connected:', socket.id);

  // Send initial data to client
  try {
    const { rows } = await query('SELECT * FROM vehicles');
    const initV = rows.map(r => ({
      id: r.id, name: r.name, status: r.status, speed: r.speed, battery: r.battery,
      location: { lat: r.lat, lng: r.lng }
    }));
    socket.emit('initialData', initV);
  } catch(e) {
    console.error('Socket initial query error', e);
  }

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Simulate live vehicle movement with DB updates
setInterval(async () => {
  try {
    const { rows } = await query("SELECT * FROM vehicles WHERE status = 'In Transit'");
    
    for (const v of rows) {
      const newLat = v.lat + (Math.random() - 0.5) * 0.01;
      const newLng = v.lng + (Math.random() - 0.5) * 0.01;
      await query('UPDATE vehicles SET lat = $1, lng = $2 WHERE id = $3', [newLat, newLng, v.id]);
    }
    
    // Broadcast newly updated states
    const { rows: allVehicles } = await query('SELECT * FROM vehicles');
    const broadcastV = allVehicles.map(r => ({
       id: r.id, name: r.name, status: r.status, speed: r.speed, battery: r.battery,
       location: { lat: r.lat, lng: r.lng }
    }));
    
    io.emit('vehicleLocationUpdate', broadcastV);
  } catch(e) {
    // Fail silently if DB is not connected yet so app doesn't crash on boot without env
  }
}, 2000); // update every 2 seconds

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
