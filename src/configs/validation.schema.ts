import * as Joi from 'joi';

export const validationSchema = Joi.object({
  NODE_ENV: Joi.string().trim().valid('LOCAL', 'DEV', 'PROD').required(),
  MONGO_URI: Joi.string().trim().required(),
  SYSTEM_SMTP_HOST: Joi.string().trim().required(),
  SYSTEM_SMTP_PORT: Joi.number().required(),
  SYSTEM_SMTP_PASS: Joi.string().trim().required(),
  SYSTEM_SENDER_EMAIL: Joi.string().trim().required(),
  JWT_SECRET: Joi.string().trim().required(),
  CORE_REDIS_HOST: Joi.string().trim().required().when('NODE_ENV', {
    not: 'LOCAL',
    then: Joi.string().trim().required(),
    otherwise: Joi.string().trim().optional(),
  }),
  CORE_REDIS_PORT: Joi.number().required().when('NODE_ENV', {
    not: 'LOCAL',
    then: Joi.number().required(),
    otherwise: Joi.number().optional(),
  }),
  CORE_REDIS_PASSWORD: Joi.string()
    .trim()
    .required()
    .when('NODE_ENV', {
      not: Joi.valid('LOCAL', 'DEV'),
      then: Joi.string().trim().required(),
      otherwise: Joi.string().trim().optional(),
    }),
  AWS_REGION: Joi.string().trim().required(),
  AWS_ACCOUNT_ID: Joi.string().trim().required(),
  AWS_SECRET_ACCESS_KEY: Joi.string().trim().required(),
  AWS_ACCESS_KEY_ID: Joi.string().trim().required(),
  SYSTEM_CLIENT_APP: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .required(),

  SALT_OR_ROUNDS: Joi.number().integer().min(4).max(20).required(),
  SYSTEM_SERVER_APP: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  FIREBASE_PROJECT_ID: Joi.string().trim().required(),
  FIREBASE_PRIVATE_KEY: Joi.string().trim().required(),
  FIREBASE_CLIENT_EMAIL: Joi.string().trim().required(),
  SYSTEM_EXT_CLIENT_APP: Joi.string()
    .trim()
    .uri({ scheme: ['http', 'https'] })
    .required(),
  CRYPTO_PASSWORD: Joi.string().trim().required(),
  ENDORSEMENT_PUBLIC_KEY: Joi.string().trim().required(),
  ENDORSEMENT_PRIVATE_KEY: Joi.string().trim().required(),
  FILEBASE_REGION: Joi.string().trim().required(),
  FILEBASE_BUCKET: Joi.string().trim().required(),
  FILEBASE_ACCESS_KEY: Joi.string().trim().required(),
  FILEBASE_SECRET_KEY: Joi.string().trim().required(),
  FILEBASE_GATEAWAY_BASEURL: Joi.string().trim().required(),
  IPFS_GATEAWAY_BASEURL: Joi.string().trim().required(),
  HEDERA_TESTNET_REST_API_BASEURL: Joi.string().trim().required(),
  HEDERA_TESTNET_OPERATOR_ID: Joi.string().trim().required(),
  HEDERA_TESTNET_OPERATOR_PVKEY: Joi.string().trim().required(),
  HEDERA_MAINNET_REST_API_BASEURL: Joi.string().trim().required(),
  HEDERA_MAINNET_OPERATOR_ID: Joi.string().trim().required(),
  HEDERA_MAINNET_MNEMONIC: Joi.string().trim().required(),
  HEDERA_NET: Joi.string().trim().valid('testnet', 'mainnet').required(),
  WEB_ACCOUNT_PASSWORD: Joi.string().trim().required(),
});
