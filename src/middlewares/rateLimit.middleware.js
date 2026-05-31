// In-memory rate limiting middleware
const rateLimitMap = new Map();

// Default configuration: 200 requests per 15 minutes
const WINDOW_MS = 15 * 60 * 1000;
const MAX_REQUESTS = 200;

export const rateLimiter = (req, res, next) => {
  const ip = req.ip || req.headers["x-forwarded-for"] || req.socket.remoteAddress || "unknown";
  const now = Date.now();

  let clientData = rateLimitMap.get(ip);

  // If no record exists or the rate limit window has expired, reset
  if (!clientData || now > clientData.resetTime) {
    clientData = {
      count: 1,
      resetTime: now + WINDOW_MS,
    };
    rateLimitMap.set(ip, clientData);
  } else {
    // Increment the request count
    clientData.count += 1;
  }

  const remaining = Math.max(0, MAX_REQUESTS - clientData.count);
  const resetInSecs = Math.ceil((clientData.resetTime - now) / 1000);

  // Set standard rate limit headers
  res.setHeader("X-RateLimit-Limit", MAX_REQUESTS);
  res.setHeader("X-RateLimit-Remaining", remaining);
  res.setHeader("X-RateLimit-Reset", Math.ceil(clientData.resetTime / 1000));

  if (clientData.count > MAX_REQUESTS) {
    return res.status(429).json({
      success: false,
      message: `Quá nhiều yêu cầu từ địa chỉ IP này. Vui lòng thử lại sau ${Math.ceil(resetInSecs / 60)} phút.`,
    });
  }

  next();
};

// Cleanup routine: run every 30 minutes to clean up expired IPs and prevent memory leaks
setInterval(() => {
  const now = Date.now();
  for (const [ip, data] of rateLimitMap.entries()) {
    if (now > data.resetTime) {
      rateLimitMap.delete(ip);
    }
  }
}, 30 * 60 * 1000).unref(); // Use unref to not prevent the process from exiting if needed
