import jwt from 'jsonwebtoken';

export default function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ message: 'Token manquant' });
  }

  const token = authHeader.split(' ')[1]; // "Bearer xxx"

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // injecté dans le controller
    req.user = decoded;

    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token invalide' });
  }
}
