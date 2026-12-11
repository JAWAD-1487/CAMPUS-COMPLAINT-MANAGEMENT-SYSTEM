import knex, { Knex } from "knex";
import config from "../knexfile";

const environment = process.env.NODE_ENV || "development";
const knexConfig = config[environment];

const globalForKnex = globalThis as unknown as {
  knexInstance?: Knex;
};

export const db = globalForKnex.knexInstance ?? knex(knexConfig);

if (process.env.NODE_ENV !== "production") {
  globalForKnex.knexInstance = db;
}