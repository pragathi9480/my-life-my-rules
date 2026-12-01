const DB_NAME = 'my_life_my_rules_db';
const DB_VERSION = 1;
const IMAGE_STORE = 'images';

function openDB(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof indexedDB === 'undefined') {
      reject(new Error('IndexedDB is not supported in this browser.'));
      return;
    }
    const request = indexedDB.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      if (!db.objectStoreNames.contains(IMAGE_STORE)) {
        db.createObjectStore(IMAGE_STORE, { keyPath: 'id' });
      }
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('Failed to open IndexedDB'));
  });
}

export interface StoredImageRecord {
  id: string;
  dataUrl: string;
  mimeType: string;
  name: string;
  sizeBytes: number;
  createdAt: string;
}

export async function saveImageToIDB(record: StoredImageRecord): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    tx.objectStore(IMAGE_STORE).put(record);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to save image'));
  });
}

export async function getImageFromIDB(id: string): Promise<StoredImageRecord | undefined> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readonly');
    const req = tx.objectStore(IMAGE_STORE).get(id);
    req.onsuccess = () => resolve(req.result as StoredImageRecord | undefined);
    req.onerror = () => reject(req.error ?? new Error('Failed to read image'));
  });
}

export async function deleteImageFromIDB(id: string): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    tx.objectStore(IMAGE_STORE).delete(id);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to delete image'));
  });
}

export async function getAllImagesFromIDB(): Promise<StoredImageRecord[]> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readonly');
    const req = tx.objectStore(IMAGE_STORE).getAll();
    req.onsuccess = () => resolve((req.result as StoredImageRecord[]) || []);
    req.onerror = () => reject(req.error ?? new Error('Failed to export images'));
  });
}

export async function clearAllImagesFromIDB(): Promise<void> {
  const db = await openDB();
  return new Promise((resolve, reject) => {
    const tx = db.transaction(IMAGE_STORE, 'readwrite');
    tx.objectStore(IMAGE_STORE).clear();
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error ?? new Error('Failed to clear images'));
  });
}

const ALLOWED_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp', 'image/gif']);
const MAX_RAW_SIZE_BYTES = 12 * 1024 * 1024; // 12 MB input cap

/**
 * Validates an uploaded image file and resizes/compresses overly large images
 * so they remain crisp while keeping storage efficient and reliable.
 */
export async function processAndStoreImage(file: File): Promise<StoredImageRecord> {
  if (!ALLOWED_TYPES.has(file.type)) {
    throw new Error('Unsupported image format. Please upload a JPG, PNG, WebP, or GIF image.');
  }
  if (file.size > MAX_RAW_SIZE_BYTES) {
    throw new Error('Image is too large (max 12 MB). Please choose a smaller file.');
  }

  const rawDataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.readAsDataURL(file);
  });

  // Preserve animated GIFs directly, otherwise optimize dimensions if > 1400px
  let finalDataUrl = rawDataUrl;
  let finalMime = file.type;

  if (file.type !== 'image/gif') {
    finalDataUrl = await new Promise<string>((resolve) => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 1400;
        let { width, height } = img;
        if (width <= maxDim && height <= maxDim && file.size < 800 * 1024) {
          resolve(rawDataUrl);
          return;
        }
        if (width > maxDim || height > maxDim) {
          const ratio = Math.min(maxDim / width, maxDim / height);
          width = Math.round(width * ratio);
          height = Math.round(height * ratio);
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(rawDataUrl);
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const outputType = file.type === 'image/png' ? 'image/png' : 'image/jpeg';
        finalMime = outputType;
        resolve(canvas.toDataURL(outputType, 0.86));
      };
      img.onerror = () => resolve(rawDataUrl);
      img.src = rawDataUrl;
    });
  }

  const id = `img_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
  const record: StoredImageRecord = {
    id,
    dataUrl: finalDataUrl,
    mimeType: finalMime,
    name: file.name,
    sizeBytes: Math.round((finalDataUrl.length * 3) / 4),
    createdAt: new Date().toISOString(),
  };
  await saveImageToIDB(record);
  return record;
}
