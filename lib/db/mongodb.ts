import { Db, MongoClient } from "mongodb";
import { env } from "../config/env";
import { logger } from "../observability/logger";

let cachedClient: MongoClient | null = null;
let cachedDb: Db | null = null;
let clientPromise: Promise<{ client: MongoClient; db: Db }> | null = null;

async function createMongoConnection() {
  const client = new MongoClient(env.mongodbUri, {
    appName: "tqu-qlkh",
    maxPoolSize: env.mongodbMaxPoolSize,
    minPoolSize: 0,
    maxConnecting: env.mongodbMaxConnecting,
    maxIdleTimeMS: env.mongodbMaxIdleTimeMs,
    serverSelectionTimeoutMS: env.mongodbServerSelectionTimeoutMs,
    connectTimeoutMS: env.mongodbConnectTimeoutMs,
    socketTimeoutMS: env.mongodbSocketTimeoutMs,
  });

  await client.connect();
  const db = client.db(env.mongodbDb);
  cachedClient = client;
  cachedDb = db;

  return { client, db };
}

export async function connectToDatabase() {
  if (cachedClient && cachedDb) {
    return { client: cachedClient, db: cachedDb };
  }

  if (!clientPromise) {
    clientPromise = createMongoConnection().catch((error) => {
      clientPromise = null;
      logger.error("mongodb_connection_failed", error);
      throw new Error("Khong the ket noi den MongoDB");
    });
  }

  return clientPromise;
}
