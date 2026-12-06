import { Sequelize } from "sequelize";
import dotenv from "dotenv";

dotenv.config();

const schema = (process.env.DB_SCHEMA || "public").trim() || "public";
const useSsl =
  process.env.DB_SSL === "true" ||
  Boolean(process.env.DATABASE_URL && !process.env.DATABASE_URL.includes("localhost"));

const commonOptions = {
  dialect: "postgres",
  logging: false,
  schema,
  define: {
    schema,
  },
  dialectOptions: useSsl
    ? {
        ssl: {
          require: true,
          rejectUnauthorized: false,
        },
      }
    : {},
};

const sequelize = process.env.DATABASE_URL
  ? new Sequelize(process.env.DATABASE_URL, commonOptions)
  : new Sequelize(
      process.env.DB_NAME || "postgres",
      process.env.DB_USER || "postgres",
      process.env.DB_PASSWORD || "",
      {
        ...commonOptions,
        host: process.env.DB_HOST || "localhost",
        port: Number(process.env.DB_PORT || 5432),
      }
    );

export { schema as dbSchema };
export default sequelize;
