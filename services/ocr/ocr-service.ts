/**
 * OCR Service for Scanned PDFs
 * Supports multiple OCR backends
 */

import { GOOGLE_CLOUD_API_KEY } from '@/constants/api-keys';
import * as FileSystem from 'expo-file-system/legacy';

export interface OCRResult {
  success: boolean;
  text?: string;
  confidence?: number;
  error?: string;
}

/**
 * Detect if a PDF page is scanned (has minimal text)
 */
export const isScannedPage = (extractedText: string): boolean => {
  const trimmedText = extractedText.trim();
  // If less than 50 characters or contains OCR warning, it's likely scanned
  return trimmedText.length < 50 || trimmedText.includes('possibly scanned');
};

/**
 * Extract text from scanned PDF page using Google Cloud Vision API
 */
export const extractTextWithGoogleVision = async (
  imageUri: string
): Promise<OCRResult> => {
  try {
    console.log('🔍 Using Google Cloud Vision OCR...');

    if (!GOOGLE_CLOUD_API_KEY || GOOGLE_CLOUD_API_KEY === 'your-google-cloud-api-key') {
      return {
        success: false,
        error: 'Google Cloud Vision API key not configured. Add it to constants/api-keys.ts',
      };
    }

    // Read image as base64
    const base64Image = await FileSystem.readAsStringAsync(imageUri, {
      encoding: 'base64',
    });

    // Call Google Cloud Vision API
    const response = await fetch(
      `https://vision.googleapis.com/v1/images:annotate?key=${GOOGLE_CLOUD_API_KEY}`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          requests: [
            {
              image: {
                content: base64Image,
              },
              features: [
                {
                  type: 'DOCUMENT_TEXT_DETECTION',
                  maxResults: 1,
                },
              ],
            },
          ],
        }),
      }
    );

    const result = await response.json();

    if (result.responses && result.responses[0].fullTextAnnotation) {
      const extractedText = result.responses[0].fullTextAnnotation.text;
      console.log(`✅ OCR extracted ${extractedText.length} characters`);
      
      return {
        success: true,
        text: extractedText,
        confidence: 0.95, // Google Vision is generally high confidence
      };
    } else {
      return {
        success: false,
        error: 'No text detected in image',
      };
    }
  } catch (error) {
    console.error('❌ Google Vision OCR error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'OCR failed',
    };
  }
};

/**
 * Native OCR fallback (for when cloud services are unavailable)
 * This is a placeholder - would need a native OCR library like Tesseract
 */
export const extractTextWithNativeOCR = async (
  imageUri: string
): Promise<OCRResult> => {
  console.log('⚠️ Native OCR not implemented');
  console.log('💡 To add native OCR:');
  console.log('   1. Install: npm install react-native-tesseract-ocr');
  console.log('   2. Configure native modules');
  console.log('   3. Download language data files');
  
  return {
    success: false,
    error: 'Native OCR not configured. Use Google Cloud Vision or AWS Textract instead.',
  };
};

/**
 * Convert PDF page to image for OCR
 */
export const convertPDFPageToImage = async (
  pdfUri: string,
  pageNumber: number
): Promise<string | null> => {
  try {
    console.log(`📷 Converting PDF page ${pageNumber} to image...`);
    
    // This would require a PDF to image converter
    // Options:
    // 1. react-native-pdf can render pages
    // 2. Use a cloud service to convert PDF to images
    // 3. Use pdf.js to render to canvas then export
    
    console.log('⚠️ PDF to image conversion not implemented');
    console.log('💡 For scanned PDFs, use Google Cloud Vision API directly with PDF upload');
    
    return null;
  } catch (error) {
    console.error('❌ PDF to image conversion error:', error);
    return null;
  }
};

/**
 * Smart OCR - tries multiple methods
 */
export const extractTextWithOCR = async (
  imageUri: string,
  useCloud: boolean = true
): Promise<OCRResult> => {
  if (useCloud) {
    // Try Google Cloud Vision first
    const googleResult = await extractTextWithGoogleVision(imageUri);
    if (googleResult.success) {
      return googleResult;
    }
    console.log('⚠️ Cloud OCR failed, would try native OCR...');
  }
  
  // Fallback to native OCR
  return extractTextWithNativeOCR(imageUri);
};

/**
 * Batch OCR for multiple pages
 */
export const batchExtractText = async (
  imageUris: string[],
  onProgress?: (current: number, total: number) => void
): Promise<string[]> => {
  const results: string[] = [];
  
  for (let i = 0; i < imageUris.length; i++) {
    if (onProgress) {
      onProgress(i + 1, imageUris.length);
    }
    
    const result = await extractTextWithOCR(imageUris[i]);
    results.push(result.success ? result.text! : `[OCR failed for page ${i + 1}]`);
    
    // Add small delay to respect API rate limits
    await new Promise(resolve => setTimeout(resolve, 100));
  }
  
  return results;
};
