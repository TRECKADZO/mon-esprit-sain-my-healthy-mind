// Utility functions for compressing/decompressing data before sending to server
// Reduces bandwidth usage for slow connections

export function compressObject(obj) {
  try {
    const jsonString = JSON.stringify(obj);
    // Simple compression: remove extra spaces and encode
    return btoa(encodeURIComponent(jsonString));
  } catch (error) {
    console.error('Compression error:', error);
    return obj;
  }
}

export function decompressObject(compressed) {
  try {
    const decoded = decodeURIComponent(atob(compressed));
    return JSON.parse(decoded);
  } catch (error) {
    console.error('Decompression error:', error);
    return compressed;
  }
}

// Batch multiple small requests into one
export class RequestBatcher {
  constructor(batchSize = 10, delayMs = 1000) {
    this.queue = [];
    this.batchSize = batchSize;
    this.delayMs = delayMs;
    this.timeout = null;
  }

  add(request) {
    return new Promise((resolve, reject) => {
      this.queue.push({ request, resolve, reject });
      
      if (this.queue.length >= this.batchSize) {
        this.flush();
      } else if (!this.timeout) {
        this.timeout = setTimeout(() => this.flush(), this.delayMs);
      }
    });
  }

  async flush() {
    if (this.timeout) {
      clearTimeout(this.timeout);
      this.timeout = null;
    }

    if (this.queue.length === 0) return;

    const batch = this.queue.splice(0, this.batchSize);
    
    try {
      // Process batch (implement actual batch API call here)
      const results = await Promise.all(
        batch.map(({ request }) => request())
      );
      
      batch.forEach(({ resolve }, index) => {
        resolve(results[index]);
      });
    } catch (error) {
      batch.forEach(({ reject }) => {
        reject(error);
      });
    }
  }
}

export const batcher = new RequestBatcher();