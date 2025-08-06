const jwt = require("jsonwebtoken");
require("dotenv").config();

function authenticateToken(req, res, next) {
  const authHeader = req.headers["authorization"];
  const token = authHeader && authHeader.split(" ")[1];
  if (!token) return res.status(401).json({ message: "Token requerido" });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: "Token inválido" });
    req.user = user;
    next();
  });
}

function isAdmin(req, res, next) {
  // lógica para validar si el usuario es admin
  if (req.user && req.user.role === "admin") {
    next();
  } else {
    res.status(403).json({ error: "No autorizado" });
  }
}

module.exports = { authenticateToken, isAdmin };
