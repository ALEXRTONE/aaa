// Enable access to .env variables
import dotenv from 'dotenv';
dotenv.config();

import { Sequelize } from 'sequelize';

// Create a connection object
const sequelize = process.env.DB_URL
  ? new Sequelize(process.env.DB_URL, {
      dialectOptions: {
        ssl: {
          require: true,
          rejectUnauthorized: false
        }
      }
    })
  : new Sequelize(process.env.DB_NAME || '', process.env.DB_USER || '', process.env.DB_PASSWORD, {
    host: 'localhost',
    dialect: 'postgres',
    port: parseInt(process.env.DB_PORT as string),
    dialectOptions: {
      decimalNumbers: true,
    },
  });

export default sequelize;
