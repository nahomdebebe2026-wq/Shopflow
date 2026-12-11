import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { storage } from '../config/firebase';
import { getReadableErrorMessage } from '../config/errorHandler';

const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024;

export const storageService = {
  async uploadProductImage(file: File): Promise<string> {
    if (!file) throw new Error('No file provided.');

    if (!file.type.startsWith('image/')) {
      throw new Error('Selected file must be an image (JPEG, PNG, WebP, etc.).');
    }

    if (file.size > MAX_IMAGE_SIZE_BYTES) {
      throw new Error('Image size must be less than 5MB.');
    }

    try {
      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const storageRef = ref(storage, `products/${Date.now()}_${cleanName}`);
      const snapshot = await uploadBytes(storageRef, file, {
        contentType: file.type,
      });
      return await getDownloadURL(snapshot.ref);
    } catch (error: unknown) {
      console.warn('Firebase Storage upload failed:', error);
      const message = getReadableErrorMessage(error);
      throw new Error(
        message || 'Failed to upload image to Firebase Storage. You may provide an image URL directly.'
      );
    }
  },
};
