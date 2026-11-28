/**
 * demoGuard — blocks all non-GET requests for demo-account JWT holders.
 *
 * The demo token is signed with { isDemo: true } by the /api/auth/demo route.
 * authMiddleware decodes this flag and attaches it as req.user.isDemo.
 *
 * Order requirement: authMiddleware MUST run before demoGuard.
 */
export function demoGuard(req, res, next) {
  if (req.user?.isDemo === true && req.method !== 'GET') {
    return res.status(403).json({
      success: false,
      message:
        'Demo workspace is read-only. Create a free account to save your own data.',
    });
  }
  return next();
}
