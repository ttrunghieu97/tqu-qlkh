// app/api/health/route.ts
import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/db/mongodb";
import { ListBucketsCommand, S3Client } from "@aws-sdk/client-s3";
import { env } from "@/lib/config/env";

export const dynamic = "force-dynamic";

async function checkR2(): Promise<string> {
  const r2 = new S3Client({
    region: "auto",
    endpoint: env.r2Endpoint,
    credentials: {
      accessKeyId: env.r2AccessKeyId,
      secretAccessKey: env.r2SecretAccessKey,
    },
    forcePathStyle: true,
  });
  try {
    await r2.send(new ListBucketsCommand({}));
    return "ok";
  } catch (e) {
    return `error: ${e instanceof Error ? e.message : "unknown"}`;
  }
}

export async function GET() {
  const [mongodb, r2] = await Promise.all([
    (async () => {
      try {
        const { db } = await connectToDatabase();
        await db.command({ ping: 1 });
        return "ok";
      } catch (e) {
        return `error: ${e instanceof Error ? e.message : "unknown"}`;
      }
    })(),
    checkR2(),
  ]);

  const ok = mongodb === "ok" && r2 === "ok";

  return NextResponse.json(
    { status: ok ? "OK" : "DEGRADED", checks: { mongodb, r2 } },
    { status: ok ? 200 : 503 }
  );
}
