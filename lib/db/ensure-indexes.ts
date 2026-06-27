import { connectToDatabase } from "./mongodb";
import { researchConfigs } from "../research/types";

async function ensureIndexes() {
  const { db } = await connectToDatabase();

  for (const [, config] of Object.entries(researchConfigs)) {
    const collection = db.collection(config.collectionName);
    await collection.createIndex(
      { hoVaTen: 1, khoa: 1, boMon: 1 },
      { background: true }
    );
    console.log(`Indexed ${config.collectionName}`);
  }

  console.log("All indexes created.");
  process.exit(0);
}

ensureIndexes().catch((err) => {
  console.error("Index creation failed:", err);
  process.exit(1);
});
