import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { Readable } from "stream";
import { env } from "../config/env";
import { sanitizePathSegment, validateR2Key } from "./paths";

let r2Client: S3Client | null = null;

function getR2Client(): S3Client {
  if (!r2Client) {
    r2Client = new S3Client({
      region: "auto",
      endpoint: env.r2Endpoint,
      credentials: {
        accessKeyId: env.r2AccessKeyId,
        secretAccessKey: env.r2SecretAccessKey,
      },
      forcePathStyle: true,
    });
  }

  return r2Client;
}

export interface R2UploadResult {
  url: string;
  pathname: string;
  size: number;
  uploadedAt: string;
}

export interface R2FileObject {
  key: string;
  body: Readable;
  contentType: string;
}

export function generateR2Path(
  hoVaTen: string,
  boMon: string,
  loaiDuLieu: string,
  fileName: string,
  itemIndex: number,
  fileIndex: number
): string {
  const fileExtension = sanitizePathSegment(fileName.split(".").pop() || "bin");
  const uniqueFileName = `${sanitizePathSegment(loaiDuLieu)}${itemIndex + 1}_${
    fileIndex + 1
  }.${fileExtension}`;

  return [
    "QLKH",
    sanitizePathSegment(boMon),
    sanitizePathSegment(hoVaTen),
    sanitizePathSegment(loaiDuLieu),
    uniqueFileName,
  ].join("/");
}

export async function createPresignedUploadUrl({
  key,
  contentType,
}: {
  key: string;
  contentType: string;
}): Promise<string> {
  if (!validateR2Key(key)) {
    throw new Error("Invalid upload path");
  }

  const command = new PutObjectCommand({
    Bucket: env.r2Bucket,
    Key: key,
    ContentType: contentType || "application/octet-stream",
  });

  return getSignedUrl(getR2Client(), command, { expiresIn: 300 });
}

export async function headFileInR2(key: string): Promise<{ contentLength?: number; contentType?: string }> {
  if (!validateR2Key(key)) {
    throw new Error("Invalid file path");
  }

  const response = await getR2Client().send(
    new HeadObjectCommand({
      Bucket: env.r2Bucket,
      Key: key,
    })
  );

  return {
    contentLength: response.ContentLength,
    contentType: response.ContentType,
  };
}

export async function createPresignedDownloadUrl(key: string): Promise<string> {
  if (!validateR2Key(key)) {
    throw new Error("Invalid file path");
  }

  const command = new GetObjectCommand({
    Bucket: env.r2Bucket,
    Key: key,
  });

  return getSignedUrl(getR2Client(), command, { expiresIn: 3600 });
}

export async function getFileFromR2(
  key: string
): Promise<{ body: Readable; contentType: string }> {
  if (!validateR2Key(key)) {
    throw new Error("Invalid file path");
  }

  try {
    const response = await getR2Client().send(
      new GetObjectCommand({
        Bucket: env.r2Bucket,
        Key: key,
      })
    );

    return {
      body: response.Body as Readable,
      contentType: response.ContentType || "application/octet-stream",
    };
  } catch (error) {
    throw new Error(
      `Khong the doc file tu R2: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
}

function toDeleteKeys(prefix: string, keepKeys?: Set<string>) {
  return async (): Promise<string[]> => {
    const keys: string[] = [];
    let continuationToken: string | undefined;
    do {
      const response = await getR2Client().send(
        new ListObjectsV2Command({
          Bucket: env.r2Bucket,
          Prefix: prefix,
          ContinuationToken: continuationToken,
        })
      );
      if (response.Contents) {
        for (const obj of response.Contents) {
          if (obj.Key && (!keepKeys || !keepKeys.has(obj.Key))) keys.push(obj.Key);
        }
      }
      continuationToken = response.IsTruncated ? response.NextContinuationToken : undefined;
    } while (continuationToken);
    return keys;
  };
}

export async function deleteDirectoryFromR2(prefix: string): Promise<void> {
  if (!validateR2Key(`${prefix}/placeholder`)) throw new Error("Invalid delete prefix");
  const keys = await toDeleteKeys(prefix)();
  if (!keys.length) return;
  await batchProcess(keys, (key) =>
    getR2Client().send(new DeleteObjectCommand({ Bucket: env.r2Bucket, Key: key })).then(() => {})
  );
}

export async function deleteDirectoryFromR2Except(
  prefix: string,
  keepKeys: Set<string>
): Promise<void> {
  if (!validateR2Key(`${prefix}/placeholder`)) throw new Error("Invalid delete prefix");
  const keys = await toDeleteKeys(prefix, keepKeys)();
  if (!keys.length) return;
  await batchProcess(keys, (key) =>
    getR2Client().send(new DeleteObjectCommand({ Bucket: env.r2Bucket, Key: key })).then(() => {})
  );
}

export async function listAllR2Keys(prefix: string): Promise<string[]> {
  const keys: string[] = [];
  let continuationToken: string | undefined;

  do {
    const response = await getR2Client().send(
      new ListObjectsV2Command({
        Bucket: env.r2Bucket,
        Prefix: prefix,
        ContinuationToken: continuationToken,
      })
    );

    if (response.Contents) {
      for (const obj of response.Contents) {
        if (obj.Key) keys.push(obj.Key);
      }
    }

    continuationToken = response.IsTruncated
      ? response.NextContinuationToken
      : undefined;
  } while (continuationToken);

  return keys;
}

export async function* iterateAllR2Files(prefix: string): AsyncGenerator<R2FileObject> {
  const keys = await listAllR2Keys(prefix);
  for (const key of keys) {
    const fileResponse = await getR2Client().send(
      new GetObjectCommand({ Bucket: env.r2Bucket, Key: key })
    );
    yield {
      key,
      body: fileResponse.Body as Readable,
      contentType: fileResponse.ContentType || "application/octet-stream",
    };
  }
}

async function batchProcess<T>(
  items: T[],
  fn: (item: T) => Promise<void>,
  concurrency = 20
): Promise<void> {
  let index = 0;
  async function worker() {
    while (index < items.length) {
      const i = index++;
      await fn(items[i]);
    }
  }
  const workers = Array.from({ length: Math.min(concurrency, items.length) }, worker);
  await Promise.all(workers);
}
