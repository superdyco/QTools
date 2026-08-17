export interface StoredBlob {
  /** Storage key, also the last path segment of the public URL. */
  name: string;
  contentType: string;
  sizeBytes: number;
}

/**
 * Persistence port for uploaded images.
 *
 * The prototype labels every uploaded file "Cloudflare R2", so production
 * storage is object storage. This interface is what an R2 (or any
 * S3-compatible) driver has to satisfy.
 */
export interface BlobStore {
  put(name: string, data: Uint8Array, contentType: string): Promise<StoredBlob>;
  get(name: string): Promise<{ data: Uint8Array; contentType: string } | null>;
}
