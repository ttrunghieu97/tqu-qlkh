import { ObjectId, type Db } from "mongodb";
import { connectToDatabase } from "../db/mongodb";
import { researchConfigs } from "./types";

export interface SaveResearchData {
  hoVaTen: string;
  khoa: string;
  boMon: string;
  dinhMuc: string;
  [key: string]: unknown;
}

export interface ResearchPagination {
  limit: number;
  skip: number;
}

async function getDb(): Promise<Db> {
  const { db } = await connectToDatabase();
  return db;
}

export async function upsertResearchRecord(
  collectionName: string,
  data: SaveResearchData
) {
  const db = await getDb();
  const filter = {
    hoVaTen: data.hoVaTen,
    khoa: data.khoa,
    boMon: data.boMon,
  };

  const result = await db.collection(collectionName).updateOne(
    filter,
    {
      $set: {
        ...data,
        updatedAt: new Date(),
      },
      $setOnInsert: {
        createdAt: new Date(),
      },
    },
    { upsert: true }
  );

  if (!result.acknowledged) {
    return { acknowledged: false, recordId: null };
  }

  if (result.upsertedId) {
    return { acknowledged: true, recordId: result.upsertedId.toString() };
  }

  const existingRecord = await db
    .collection(collectionName)
    .findOne(filter, { projection: { _id: 1 } });

  return {
    acknowledged: true,
    recordId: existingRecord?._id instanceof ObjectId ? existingRecord._id.toString() : null,
  };
}

export async function findResearchRecords({ limit, skip }: ResearchPagination) {
  const db = await getDb();

  const [deTai, baiBao, sach, huongDanSV, giaiThuong] = await Promise.all([
    db.collection(researchConfigs["de-tai"].collectionName).find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection(researchConfigs["bai-bao"].collectionName).find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection(researchConfigs.sach.collectionName).find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection(researchConfigs["huong-dan-sv"].collectionName).find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
    db.collection(researchConfigs["giai-thuong"].collectionName).find({}).sort({ createdAt: -1 }).skip(skip).limit(limit).toArray(),
  ]);

  return { deTai, baiBao, sach, huongDanSV, giaiThuong };
}

export async function countResearchRecords() {
  const db = await getDb();

  const [deTai, baiBao, sach, huongDanSV, giaiThuong] = await Promise.all([
    db.collection(researchConfigs["de-tai"].collectionName).countDocuments(),
    db.collection(researchConfigs["bai-bao"].collectionName).countDocuments(),
    db.collection(researchConfigs.sach.collectionName).countDocuments(),
    db.collection(researchConfigs["huong-dan-sv"].collectionName).countDocuments(),
    db.collection(researchConfigs["giai-thuong"].collectionName).countDocuments(),
  ]);

  return { deTai, baiBao, sach, huongDanSV, giaiThuong };
}
