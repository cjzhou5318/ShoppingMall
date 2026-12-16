import * as Joi from 'joi';

export const envValidationSchema = Joi.object({
  PORT: Joi.number().default(3000),

  DB_TYPE: Joi.string().valid('mysql', 'sqljs').default('mysql'),
  DB_HOST: Joi.string().allow('').default('localhost'),
  DB_PORT: Joi.number().default(3306),
  DB_USER: Joi.string().allow('').default('root'),
  DB_PASSWORD: Joi.string().allow('').default(''),
  DB_NAME: Joi.string().allow('').default('shop_db'),
  DB_POOL_SIZE: Joi.number().default(10),
  DB_SQLJS_LOCATION: Joi.string().default('./data/shop.db'),

  JWT_SECRET: Joi.string().min(16).required(),
  JWT_ACCESS_EXPIRES_IN: Joi.string().default('15m'),
  JWT_REFRESH_EXPIRES_IN: Joi.string().default('7d'),

  CORS_ORIGINS: Joi.string().default('http://localhost:5173'),
  LOG_LEVEL: Joi.string()
    .valid('error', 'warn', 'info', 'debug')
    .default('info'),
});
