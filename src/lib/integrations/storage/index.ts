import type { StorageProvider } from "@/lib/integrations/types";

// Mock storage: returns deterministic keys and an internal upload endpoint.
// In prod this is replaced with presigned S3 (ap-south-1, SSE-KMS) URLs.
const mockStorage: StorageProvider = {
  async createUploadTarget({ investorId, type }) {
    const storageKey = `investors/${investorId}/${type.toLowerCase()}/${Date.now()}`;
    return { storageKey, uploadUrl: `/api/dev/upload?key=${encodeURIComponent(storageKey)}` };
  },
  async getDownloadUrl(storageKey) {
    return `/api/dev/download?key=${encodeURIComponent(storageKey)}`;
  },
};

// TODO(live): AWS S3 adapter with presigned URLs + KMS encryption.
export function getStorageProvider(): StorageProvider {
  return mockStorage;
}
