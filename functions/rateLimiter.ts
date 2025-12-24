/**
 * Rate Limiting Utility for Backend Functions
 * Simple in-memory rate limiter (use Redis in production)
 */

const requestCounts = new Map();
const RATE_LIMITS = {
  default: { requests: 100, window: 60000 }, // 100 req/min
  auth: { requests: 5, window: 60000 },      // 5 req/min for auth
  messages: { requests: 30, window: 60000 }, // 30 req/min for messages
  appointments: { requests: 10, window: 60000 } // 10 req/min
};

export function rateLimit(identifier, limitType = 'default') {
  const limit = RATE_LIMITS[limitType];
  const key = `${limitType}:${identifier}`;
  const now = Date.now();

  // Get or create tracking data
  if (!requestCounts.has(key)) {
    requestCounts.set(key, { count: 0, resetTime: now + limit.window });
  }

  const data = requestCounts.get(key);

  // Reset if window expired
  if (now > data.resetTime) {
    data.count = 0;
    data.resetTime = now + limit.window;
  }

  // Check limit
  if (data.count >= limit.requests) {
    const retryAfter = Math.ceil((data.resetTime - now) / 1000);
    return {
      allowed: false,
      retryAfter,
      limit: limit.requests,
      remaining: 0
    };
  }

  // Increment counter
  data.count++;
  
  return {
    allowed: true,
    limit: limit.requests,
    remaining: limit.requests - data.count,
    resetTime: data.resetTime
  };
}

export function rateLimitResponse(identifier, limitType = 'default') {
  const result = rateLimit(identifier, limitType);
  
  if (!result.allowed) {
    return Response.json(
      { 
        error: 'Too many requests', 
        retryAfter: result.retryAfter 
      },
      { 
        status: 429,
        headers: {
          'X-RateLimit-Limit': result.limit.toString(),
          'X-RateLimit-Remaining': '0',
          'Retry-After': result.retryAfter.toString()
        }
      }
    );
  }

  return null; // Allowed
}

// Cleanup old entries every 5 minutes
setInterval(() => {
  const now = Date.now();
  for (const [key, data] of requestCounts.entries()) {
    if (now > data.resetTime + 300000) { // 5 min buffer
      requestCounts.delete(key);
    }
  }
}, 300000);