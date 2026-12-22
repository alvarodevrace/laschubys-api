import type {
  CorsOptions,
  CorsOptionsDelegate,
} from '@nestjs/common/interfaces/external/cors-options.interface';

const METHODS = ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'];
const ALLOWED_HEADERS = ['Content-Type', 'Authorization', 'X-CSRF-Token'];

export function createCorsOptionsDelegate(
  allowedOrigins: readonly string[],
): CorsOptionsDelegate<{ headers: Record<string, string | string[] | undefined> }> {
  return (req, callback) => {
    const origin = req.headers['origin'];
    const isAllowed = typeof origin === 'string' && allowedOrigins.includes(origin);
    const options: CorsOptions = {
      origin: isAllowed,
      credentials: isAllowed,
      methods: METHODS,
      allowedHeaders: ALLOWED_HEADERS,
    };
    callback(null, options);
  };
}
