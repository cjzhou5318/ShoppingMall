export default () => ({
  port: parseInt(process.env.PORT ?? '3000', 10),
  database: {
    type: process.env.DB_TYPE ?? 'mysql',
    host: process.env.DB_HOST ?? 'localhost',
    port: parseInt(process.env.DB_PORT ?? '3306', 10),
    username: process.env.DB_USER ?? 'root',
    password: process.env.DB_PASSWORD ?? '',
    name: process.env.DB_NAME ?? 'shop_db',
    poolSize: parseInt(process.env.DB_POOL_SIZE ?? '10', 10),
    sqljsLocation: process.env.DB_SQLJS_LOCATION ?? './data/shop.db',
  },
  auth: {
    jwtSecret: process.env.JWT_SECRET as string,
    accessExpiresIn: process.env.JWT_ACCESS_EXPIRES_IN ?? '15m',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRES_IN ?? '7d',
  },
  cors: {
    origins: (process.env.CORS_ORIGINS ?? 'http://localhost:5173')
      .split(',')
      .map((origin) => origin.trim())
      .filter(Boolean),
  },
  logLevel: process.env.LOG_LEVEL ?? 'info',
});
