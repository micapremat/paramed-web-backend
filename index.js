const express = require('express');
const cors = require('cors');
require('dotenv').config();

const userRoutes = require('./routes/users'); // Asegúrate que la ruta es correcta

const app = express();
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:4321', // Tu frontend en Astro
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization'],
  credentials: true
}));

app.use('/api', userRoutes); // Esto hace que /api/login funcione

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Servidor corriendo en http://localhost:${PORT}`);
});
