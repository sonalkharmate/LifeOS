import jwt from 'jsonwebtoken';

export function getJwtSecret() {
  const secret = process.env.JWT_SECRET?.trim();
  if (!secret) {
    throw new Error('JWT_SECRET environment variable is required.');
  }
  return secret;
}

export function signToken(userId, extraClaims = {}) {
  return jwt.sign({ userId: String(userId), ...extraClaims }, getJwtSecret(), { expiresIn: '7d' });
}

export function authMiddleware(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Authentication required. Please sign in.',
    });
  }

  try {
    const decoded = jwt.verify(token, getJwtSecret());
    req.user = { id: String(decoded.userId), isDemo: decoded.isDemo === true };
    return next();
  } catch {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired session token.',
    });
  }
}
