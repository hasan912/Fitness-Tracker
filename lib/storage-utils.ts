import { FirebaseError } from 'firebase/app'

/**
 * Get user-friendly error message from Firebase Storage error
 */
export function getStorageErrorMessage(error: unknown): string {
  if (error instanceof FirebaseError) {
    switch (error.code) {
      case 'storage/retry-limit-exceeded':
        return 'Network connection issue. Please check your internet and try again.'
      
      case 'storage/unauthorized':
        return 'You do not have permission to perform this action.'
      
      case 'storage/canceled':
        return 'Operation was cancelled.'
      
      case 'storage/quota-exceeded':
        return 'Storage quota has been exceeded. Please contact support.'
      
      case 'storage/invalid-checksum':
        return 'File upload failed due to corruption. Please try again.'
      
      case 'storage/server-file-wrong-size':
        return 'File size mismatch. Please try uploading again.'
      
      case 'storage/object-not-found':
        return 'File not found.'
      
      case 'storage/bucket-not-found':
        return 'Storage bucket not found. Please contact support.'
      
      case 'storage/unauthenticated':
        return 'Please sign in to continue.'
      
      case 'storage/invalid-url':
        return 'Invalid file URL.'
      
      case 'storage/invalid-argument':
        return 'Invalid file or operation.'
      
      case 'storage/no-default-bucket':
        return 'No default storage bucket configured. Please contact support.'
      
      case 'storage/cannot-slice-blob':
        return 'Cannot process this file. Please try a different file.'
      
      default:
        return error.message || 'An unknown error occurred.'
    }
  }
  
  if (error instanceof Error) {
    return error.message
  }
  
  return 'An unknown error occurred.'
}

/**
 * Retry a storage operation with exponential backoff
 */
export async function retryStorageOperation<T>(
  operation: () => Promise<T>,
  maxRetries: number = 3,
  baseDelay: number = 1000
): Promise<T> {
  let lastError: unknown
  
  for (let attempt = 0; attempt < maxRetries; attempt++) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      
      // Don't retry certain errors
      if (error instanceof FirebaseError) {
        const nonRetriableErrors = [
          'storage/unauthorized',
          'storage/unauthenticated',
          'storage/object-not-found',
          'storage/quota-exceeded',
          'storage/invalid-argument',
        ]
        
        if (nonRetriableErrors.includes(error.code)) {
          throw error
        }
      }
      
      // Wait before retrying (exponential backoff)
      if (attempt < maxRetries - 1) {
        const delay = baseDelay * Math.pow(2, attempt)
        await new Promise(resolve => setTimeout(resolve, delay))
      }
    }
  }
  
  throw lastError
}

/**
 * Check if file size is within limits
 */
export function validateFileSize(
  file: File,
  maxSizeMB: number = 10
): { valid: boolean; message?: string } {
  const maxSizeBytes = maxSizeMB * 1024 * 1024
  
  if (file.size > maxSizeBytes) {
    return {
      valid: false,
      message: `File size must be less than ${maxSizeMB}MB. Your file is ${(file.size / 1024 / 1024).toFixed(2)}MB.`
    }
  }
  
  return { valid: true }
}

/**
 * Check if file type is allowed
 */
export function validateFileType(
  file: File,
  allowedTypes: string[] = ['image/jpeg', 'image/png', 'image/gif', 'image/webp']
): { valid: boolean; message?: string } {
  if (!allowedTypes.includes(file.type)) {
    return {
      valid: false,
      message: `File type not allowed. Allowed types: ${allowedTypes.join(', ')}`
    }
  }
  
  return { valid: true }
}
