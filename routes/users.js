const express = require("express");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const pool = require("../db");
const router = express.Router();
const { authenticateToken, isAdmin } = require("../middleware/auth");

// LOGIN
router.post("/login", async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res
      .status(400)
      .json({ message: "Email y contraseña son requeridos" });
  }

  try {
    const result = await pool.query("SELECT * FROM users WHERE email = $1", [
      email,
    ]);

    if (result.rows.length === 0) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const user = result.rows[0];

    if (!user.password_hash) {
      return res
        .status(500)
        .json({ message: "Error en la base de datos: falta contraseña" });
    }

    const validPassword = await bcrypt.compare(password, user.password_hash);

    if (!validPassword) {
      return res.status(401).json({ message: "Credenciales inválidas" });
    }

    const token = jwt.sign(
      { id: user.id, nombre: user.nombre, email: user.email, rol: user.rol },
      process.env.JWT_SECRET,
      { expiresIn: "1h" }
    );

    res.json({
      token,
      user: {
        id: user.id,
        nombre: user.nombre,
        email: user.email,
        rol: user.rol,
      },
    });
  } catch (error) {
    console.error("Error en login:", error);
    res.status(500).json({ message: "Error del servidor" });
  }
});

// CREAR USUARIO (solo admin)
router.post("/create", authenticateToken, isAdmin, async (req, res) => {
  const {
    nombre,
    apellido,
    nacimiento,
    rol,
    email,
    telefono,
    carrera,
    password,
  } = req.body;

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    await pool.query(
      `INSERT INTO users (nombre, apellido, nacimiento, rol, email, telefono, carrera, password, creado_en)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())`,
      [
        nombre,
        apellido,
        nacimiento,
        rol,
        email,
        telefono || null,
        carrera,
        hashedPassword,
      ]
    );

    res.status(201).json({ message: "Usuario creado correctamente" });
  } catch (err) {
    res.status(500).json({ error: "Error al crear usuario" });
  }
});

// ELIMINAR USUARIO (solo admin)
router.delete("/:id", authenticateToken, isAdmin, async (req, res) => {
  const { id } = req.params;

  try {
    await pool.query("DELETE FROM users WHERE id = $1", [id]);
    res.json({ message: "Usuario eliminado" });
  } catch (err) {
    res.status(500).json({ error: "Error al eliminar usuario" });
  }
});

router.get("/logged-user", authenticateToken, (req, res) => {
  res.json(req.user);
});

module.exports = router;
