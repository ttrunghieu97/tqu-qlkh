export function readOptionalIntEnv(
  name: string,
  fallback: number,
  options: { min?: number; max?: number } = {}
): number {
  const value = process.env[name];
  if (!value) return fallback;

  const parsed = Number.parseInt(value, 10);
  if (!Number.isFinite(parsed)) return fallback;
  if (options.min !== undefined && parsed < options.min) return fallback;
  if (options.max !== undefined && parsed > options.max) return fallback;

  return parsed;
}

function requireEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

export const env = {
  get mongodbUri() {
    return requireEnv("MONGODB_URI");
  },
  get mongodbDb() {
    return process.env.MONGODB_DB || "NCKH";
  },
  get mongodbMaxPoolSize() {
    return readOptionalIntEnv("MONGODB_MAX_POOL_SIZE", 2, { min: 1 });
  },
  get mongodbMaxConnecting() {
    return readOptionalIntEnv("MONGODB_MAX_CONNECTING", 1, { min: 1 });
  },
  get mongodbMaxIdleTimeMs() {
    return readOptionalIntEnv("MONGODB_MAX_IDLE_TIME_MS", 30000, { min: 1000 });
  },
  get mongodbServerSelectionTimeoutMs() {
    return readOptionalIntEnv("MONGODB_SERVER_SELECTION_TIMEOUT_MS", 5000, { min: 1000 });
  },
  get mongodbConnectTimeoutMs() {
    return readOptionalIntEnv("MONGODB_CONNECT_TIMEOUT_MS", 5000, { min: 1000 });
  },
  get mongodbSocketTimeoutMs() {
    return readOptionalIntEnv("MONGODB_SOCKET_TIMEOUT_MS", 30000, { min: 1000 });
  },
  get r2Endpoint() {
    return requireEnv("R2_ENDPOINT");
  },
  get r2AccessKeyId() {
    return requireEnv("R2_ACCESS_KEY_ID");
  },
  get r2SecretAccessKey() {
    return requireEnv("R2_SECRET_ACCESS_KEY");
  },
  get r2Bucket() {
    return requireEnv("R2_BUCKET");
  },
  get maxUploadFileSizeMb() {
    return Number.parseInt(process.env.MAX_UPLOAD_FILE_SIZE_MB || "50", 10);
  },
  get maxTotalUploadSizeMb() {
    return Number.parseInt(process.env.MAX_TOTAL_UPLOAD_SIZE_MB || "500", 10);
  },
};
