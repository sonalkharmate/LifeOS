import mongoose from 'mongoose';

/**
 * Express param middleware that rejects malformed MongoDB ObjectId parameters.
 */
export function validateObjectId(_req, res, next, id) {
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid resource identifier.',
    });
  }
  return next();
}
