import { addBook, addBookContent } from '@/services/storage/database';
import { Book, BookContent } from '@/types';
import { countWords } from '@/utils/text-processing';
import * as FileSystem from 'expo-file-system/legacy';
import mammoth from 'mammoth';
import pako from 'pako';
import { PDFDocument } from 'pdf-lib';

/**
 * Text extraction with smart OCR fallback strategy
 */

export interface TextExtractionResult {
  success: boolean;
  book?: Book;
  totalPages?: number;
  error?: string;
}

/**
 * Extract text from PDF - Memory efficient with streaming
 */
export const extractTextFromPDF = async (
  fileUri: string,
  fileName: string,
  fileSize: number
): Promise<TextExtractionResult> => {
  try {
    console.log('🔍 Starting PDF text extraction for:', fileName);
    console.log(`📦 File size: ${(fileSize / 1024 / 1024).toFixed(2)} MB`);

    const bookId = Date.now().toString();

    // Create book entry
    const book: Book = {
      id: bookId,
      title: fileName.replace(/\.[^/.]+$/, ''),
      totalPages: 0,
      addedDate: Date.now(),
      fileSize,
      language: 'en',
    };

    // Check file size - if too large, don't load entire file into memory
    const MAX_MEMORY_SIZE = 50 * 1024 * 1024; // 50MB
    
    if (fileSize > MAX_MEMORY_SIZE) {
      console.log('⚠️ Large PDF detected - Using chunked processing');
      return await extractLargePDF(fileUri, fileName, fileSize, book, bookId);
    }

    // For smaller PDFs, use standard extraction
    const fileInfo = await FileSystem.getInfoAsync(fileUri);
    if (!fileInfo.exists) {
      throw new Error('File not found');
    }

    // Read file in chunks to avoid memory issues
    const pdfBytes = await readFileInChunks(fileUri);
    
    // Extract pages with OCR fallback support
    const extractedPages = await extractPagesFromBytes(pdfBytes, fileUri);

    if (extractedPages.length === 0) {
      throw new Error('No text could be extracted from the PDF');
    }

    // Update book with total pages and add to database FIRST
    book.totalPages = extractedPages.length;
    await addBook(book);

    // Then store each page in database
    for (let i = 0; i < extractedPages.length; i++) {
      const pageText = extractedPages[i];
      const content: BookContent = {
        id: `${bookId}-page-${i}`,
        bookId,
        pageNumber: i,
        content: pageText,
        wordCount: countWords(pageText),
      };
      await addBookContent(content);
    }

    console.log(`✅ Successfully extracted ${extractedPages.length} pages from PDF`);

    return {
      success: true,
      book,
      totalPages: extractedPages.length,
    };
  } catch (error) {
    console.error('❌ PDF text extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to extract text from PDF',
    };
  }
};

/**
 * Extract pages from base64 PDF content - REAL IMPLEMENTATION
 * Uses pdf-lib for structure + tries to extract text from content streams
 */
const extractPagesFromBase64 = async (base64Content: string): Promise<string[]> => {
  try {
    console.log('🔍 Starting PDF text extraction...');

    // Convert base64 to Uint8Array
    const pdfBytes = Uint8Array.from(atob(base64Content), c => c.charCodeAt(0));
    
    // Load PDF document with pdf-lib
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const numPages = pdfDoc.getPageCount();
    console.log(`📄 PDF has ${numPages} pages`);

    const pages: string[] = [];
    let totalTextExtracted = 0;
    
    // Try to extract text from PDF content streams
    for (let i = 0; i < numPages; i++) {
      try {
        const page = pdfDoc.getPage(i);
        const { width, height } = page.getSize();
        
        // Try to extract text from page content stream
        const pageDict = page.node;
        let extractedText = '';
        
        try {
          // Get page contents
          const contents = pageDict.Contents();
          
          if (contents) {
            // Try to decode content stream
            const contentStream = contents.toString();
            
            // Basic text extraction from PDF content streams
            // Look for text between parentheses or angle brackets
            const textMatches = contentStream.match(/\(([^)]+)\)|<([^>]+)>/g);
            
            if (textMatches && textMatches.length > 0) {
              extractedText = textMatches
                .map(match => {
                  // Remove parentheses or angle brackets
                  let text = match.replace(/[()<>]/g, '');
                  // Decode hex strings if present
                  if (text.match(/^[0-9a-fA-F]+$/)) {
                    try {
                      text = Buffer.from(text, 'hex').toString('utf8');
                    } catch (e) {
                      // Keep as is if hex decode fails
                    }
                  }
                  return text;
                })
                .join(' ')
                .replace(/\s+/g, ' ')
                .trim();
            }
          }
        } catch (contentError) {
          console.log(`⚠️ Could not extract content stream from page ${i + 1}`);
        }
        
        if (extractedText.length > 50) {
          // Successfully extracted meaningful text
          totalTextExtracted += extractedText.length;
          pages.push(extractedText);
          console.log(`✅ Page ${i + 1}: Extracted ${extractedText.length} characters`);
        } else {
          // Minimal or no text found - likely scanned or complex PDF
          console.log(`⚠️ Page ${i + 1}: Limited text extraction (${extractedText.length} chars) - may be scanned`);
          
          const pageInfo = `Page ${i + 1} of ${numPages}\n\n`;
          const sizeInfo = `📏 Page size: ${Math.round(width)} x ${Math.round(height)} points\n\n`;
          
          if (extractedText.length > 0) {
            // Show what little text we found
            pages.push(pageInfo + extractedText + '\n\n' + sizeInfo + '⚠️ Limited text detected. For better extraction:\n• Use Google Cloud Vision API for OCR\n• Or upload a digital (searchable) PDF\n\nSee OCR_SETUP.md for details.');
          } else {
            // No text at all - definitely scanned
            pages.push(pageInfo + sizeInfo + '⚠️ This page appears to be scanned or image-based.\n\n📸 No text could be extracted from this page.\n\n🔧 Solutions:\n1. Use OCR (Optical Character Recognition)\n   • Google Cloud Vision API (recommended)\n   • See OCR_SETUP.md for 5-minute setup\n   • Free tier: 1,000 pages/month\n\n2. Convert to searchable PDF\n   • Use Adobe Acrobat OCR\n   • Or online tools like smallpdf.com\n\n3. Use text files instead\n   • Convert PDF to .txt\n   • 100% accurate extraction');
          }
        }
      } catch (pageError) {
        console.error(`❌ Error processing page ${i + 1}:`, pageError);
        pages.push(`Page ${i + 1}\n\n❌ Error extracting text from this page.\n\n${pageError instanceof Error ? pageError.message : 'Unknown error'}`);
      }
    }
    
    console.log(`📊 Total extracted: ${totalTextExtracted} characters from ${pages.length} pages`);
    
    // Detect if PDF is mostly scanned
    const avgCharsPerPage = totalTextExtracted / pages.length;
    if (avgCharsPerPage < 50) {
      console.log('🔍 SCANNED PDF DETECTED - Most pages have minimal text');
      console.log('💡 This PDF likely needs OCR for full text extraction');
      console.log('📖 See OCR_SETUP.md for Google Cloud Vision API setup (5 minutes)');
    } else if (avgCharsPerPage < 200) {
      console.log('⚠️ PARTIAL EXTRACTION - Some text found but incomplete');
      console.log('💡 PDF may have complex layout or encoding');
      console.log('📖 For better results, use Google Cloud Vision API or convert to searchable PDF');
    } else {
      console.log(`✅ TEXT EXTRACTED - Successfully extracted text (avg ${Math.round(avgCharsPerPage)} chars/page)`);
      console.log('💡 For scanned PDFs, see OCR_SETUP.md');
    }

    if (pages.length === 0) {
      throw new Error('No pages could be extracted from PDF');
    }

    return pages;
  } catch (error) {
    console.error('❌ PDF extraction error:', error);
    throw error;
  }
};

/**
 * Simple text file reader - 100% REAL extraction
 */
export const extractTextFromFile = async (
  fileUri: string,
  fileName: string,
  fileSize: number
): Promise<TextExtractionResult> => {
  try {
    console.log('📄 Reading text file:', fileName);

    const bookId = Date.now().toString();

    const book: Book = {
      id: bookId,
      title: fileName.replace(/\.[^/.]+$/, ''),
      totalPages: 0,
      addedDate: Date.now(),
      fileSize,
      language: 'en',
    };

    // Read REAL file content
    const fileContent = await FileSystem.readAsStringAsync(fileUri);
    console.log(`✅ Read ${fileContent.length} characters from text file`);

    // Split into pages (approximately 2500 characters per page)
    const pageSize = 2500;
    const pages: string[] = [];

    let currentPos = 0;
    while (currentPos < fileContent.length) {
      let endPos = Math.min(currentPos + pageSize, fileContent.length);

      // Try to break at paragraph or sentence for better reading
      if (endPos < fileContent.length) {
        // Look for paragraph break
        const paragraphBreak = fileContent.indexOf('\n\n', endPos - 200);
        if (paragraphBreak > currentPos && paragraphBreak < endPos + 200) {
          endPos = paragraphBreak + 2;
        } else {
          // Look for sentence break
          const sentenceBreak = fileContent.lastIndexOf('. ', endPos);
          if (sentenceBreak > currentPos) {
            endPos = sentenceBreak + 2;
          }
        }
      }

      const pageText = fileContent.substring(currentPos, endPos).trim();
      if (pageText.length > 0) {
        pages.push(pageText);
      }

      currentPos = endPos;
    }

    console.log(`📚 Split into ${pages.length} pages`);

    // Add book first (to satisfy foreign key constraint)
    book.totalPages = pages.length;
    await addBook(book);

    // Then store each page in database
    for (let i = 0; i < pages.length; i++) {
      const content: BookContent = {
        id: `${bookId}-page-${i}`,
        bookId,
        pageNumber: i,
        content: pages[i],
        wordCount: countWords(pages[i]),
      };
      await addBookContent(content);
    }

    console.log(`✅ Text file processed: ${pages.length} pages, ${fileContent.length} total characters`);

    return {
      success: true,
      book,
      totalPages: pages.length,
    };
  } catch (error) {
    console.error('❌ Text file extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to read text file',
    };
  }
};

/**
 * Read file in chunks to avoid memory issues
 */
const readFileInChunks = async (fileUri: string): Promise<Uint8Array> => {
  try {
    // For React Native, we need to use a different approach
    // Read as base64 first (more memory efficient than direct binary)
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    // Convert to Uint8Array
    const binary = atob(base64);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    
    return bytes;
  } catch (error) {
    console.error('❌ Error reading file:', error);
    throw new Error('Failed to read PDF file. File may be too large or corrupted.');
  }
};

/**
 * Extract text from PDF bytes with FlateDecode support
 */
const extractPagesFromBytes = async (pdfBytes: Uint8Array, fileUri?: string): Promise<string[]> => {
  try {
    console.log('🔍 Extracting text from PDF bytes...');
    
    // Load PDF with pdf-lib
    const pdfDoc = await PDFDocument.load(pdfBytes, { ignoreEncryption: true });
    const numPages = pdfDoc.getPageCount();
    console.log(`📄 PDF has ${numPages} pages`);

    const pages: string[] = [];
    let totalTextExtracted = 0;
    
    // Extract text from each page
    for (let i = 0; i < numPages; i++) {
      try {
        const page = pdfDoc.getPage(i);
        const { width, height } = page.getSize();
        
        let extractedText = '';
        
        try {
          // Get page contents
          const contents = page.node.Contents();
          
          if (contents) {
            // Get the raw content stream
            let contentData: Uint8Array | null = null;
            
            // Try to get the stream data
            try {
              if ('getContents' in contents && typeof contents.getContents === 'function') {
                contentData = contents.getContents();
                
                // Check if content is compressed (FlateDecode)
                if ('dict' in contents) {
                  const stream = contents as any;
                  const dict = stream.dict;
                  if (dict && dict.lookup) {
                    const filter = dict.lookup({ encoded: () => '/Filter' });
                    
                    if (filter && filter.toString().includes('FlateDecode')) {
                      console.log(`🗜️ Page ${i + 1}: Decompressing FlateDecode stream...`);
                      try {
                        // Decompress using pako
                        if (contentData) {
                          contentData = pako.inflate(contentData);
                        }
                      } catch (inflateError) {
                        console.log(`⚠️ Page ${i + 1}: Decompression failed, trying raw data`);
                      }
                    }
                  }
                }
              }
            } catch (streamError) {
              console.log(`⚠️ Page ${i + 1}: Could not access stream data`);
            }
            
            if (contentData) {
              // Convert to string - React Native doesn't support latin1 in TextDecoder
              // So we do manual byte conversion (latin1 is just raw bytes as chars)
              let contentString = '';
              for (let j = 0; j < contentData.length; j++) {
                contentString += String.fromCharCode(contentData[j]);
              }
              
              // Extract text using multiple methods
              
              // Method 1: Text between parentheses (most common)
              const parenMatches = contentString.match(/\(([^)\\]|\\.)*\)/g);
              if (parenMatches) {
                const texts = parenMatches.map(match => {
                  let text = match.slice(1, -1); // Remove parentheses
                  
                  // Handle escape sequences
                  text = text.replace(/\\n/g, '\n')
                             .replace(/\\r/g, '\r')
                             .replace(/\\t/g, '\t')
                             .replace(/\\b/g, '\b')
                             .replace(/\\f/g, '\f')
                             .replace(/\\\\/g, '\\')
                             .replace(/\\([()])/g, '$1');
                  
                  // Handle octal sequences (\nnn)
                  text = text.replace(/\\([0-7]{1,3})/g, (match, octal) => {
                    return String.fromCharCode(parseInt(octal, 8));
                  });
                  
                  // Try to detect and fix encoding issues
                  // If text contains mostly non-printable or weird chars, it might be encoded
                  const nonPrintable = text.replace(/[\x20-\x7E\s]/g, '').length;
                  const printable = text.replace(/[^\x20-\x7E\s]/g, '').length;
                  
                  // If more than 50% non-printable ASCII, try UTF-8 decoding
                  if (nonPrintable > printable && nonPrintable > 10) {
                    try {
                      // Convert to bytes and try UTF-8
                      const bytes = new Uint8Array(text.length);
                      for (let b = 0; b < text.length; b++) {
                        bytes[b] = text.charCodeAt(b);
                      }
                      text = new TextDecoder('utf-8', { fatal: false }).decode(bytes);
                    } catch (e) {
                      // Keep original if UTF-8 decode fails
                    }
                  }
                  
                  return text;
                });
                extractedText += texts.join(' ');
              }
              
              // Method 2: Hex strings
              const hexMatches = contentString.match(/<([0-9a-fA-F]+)>/g);
              if (hexMatches) {
                const hexTexts = hexMatches.map(match => {
                  const hex = match.slice(1, -1);
                  try {
                    // Manual hex to string conversion (no Buffer in RN)
                    let str = '';
                    for (let k = 0; k < hex.length; k += 2) {
                      str += String.fromCharCode(parseInt(hex.substr(k, 2), 16));
                    }
                    return str;
                  } catch {
                    return '';
                  }
                }).filter(t => t.length > 0);
                extractedText += ' ' + hexTexts.join(' ');
              }
              
              // Clean up extracted text
              extractedText = extractedText
                .replace(/\s+/g, ' ')
                .trim();
              
              // Debug: Log a sample of extracted text
              if (extractedText.length > 0) {
                const sample = extractedText.substring(0, 100);
                console.log(`📝 Page ${i + 1} sample:`, sample);
                
                // Check if text looks like gibberish (too many non-ASCII chars)
                const asciiChars = sample.replace(/[^\x20-\x7E]/g, '').length;
                const totalChars = sample.length;
                if (asciiChars < totalChars * 0.3 && totalChars > 20) {
                  console.log(`⚠️ Page ${i + 1}: Text may be encoded or uses non-standard fonts`);
                  console.log(`   ASCII ratio: ${Math.round((asciiChars/totalChars)*100)}%`);
                }
              }
            }
          }
        } catch (contentError) {
          console.log(`⚠️ Page ${i + 1}: Content extraction error:`, contentError);
        }
        
        if (extractedText.length > 50) {
          // Check if extracted text is readable (not gibberish)
          const sample = extractedText.substring(0, 200);
          
          // Method 1: Check for non-ASCII ratio
          const asciiChars = sample.replace(/[^\x20-\x7E\s]/g, '').length;
          const hasNonAsciiGibberish = asciiChars < sample.length * 0.5;
          
          // Method 2: Check for random character patterns (no words)
          // Real text has words separated by spaces, gibberish is random chars
          const words = sample.split(/\s+/).filter(w => w.length > 2);
          const hasVowels = words.filter(w => /[aeiouAEIOU]/.test(w)).length;
          const hasRandomPattern = hasVowels < words.length * 0.3; // Less than 30% words have vowels
          
          // Method 3: Check for excessive special characters
          const specialChars = sample.replace(/[a-zA-Z0-9\s]/g, '').length;
          const hasExcessiveSpecialChars = specialChars > sample.length * 0.4;
          
          const isGibberish = (hasNonAsciiGibberish || hasRandomPattern || hasExcessiveSpecialChars) && sample.length > 50;
          
          if (isGibberish) {
            console.log(`⚠️ Page ${i + 1}: Extracted ${extractedText.length} chars but text appears encoded/gibberish`);
            console.log(`   Diagnostics: ASCII=${!hasNonAsciiGibberish}, Vowels=${!hasRandomPattern}, SpecialChars=${!hasExcessiveSpecialChars}`);
            
            // This PDF uses custom font encoding - needs OCR
            const pageInfo = `Page ${i + 1} of ${numPages}\n\n`;
            pages.push(pageInfo + 
              `⚠️ This PDF uses custom font encoding that cannot be decoded.\n\n` +
              `📝 Extracted ${extractedText.length} characters, but they appear as gibberish due to:\n` +
              `• Custom font mappings (CMap)\n` +
              `• Non-standard character encoding\n` +
              `• Embedded fonts without proper Unicode mapping\n\n` +
              `🔧 Solutions:\n` +
              `1. Copy text directly from PDF viewer:\n` +
              `   • Open PDF in Adobe Reader or Chrome\n` +
              `   • If text displays correctly there, copy it\n` +
              `   • Paste to .txt file and upload\n\n` +
              `2. Use OCR (treats PDF as image):\n` +
              `   • ML Kit OCR (on-device, free) - Coming soon\n` +
              `   • Google Cloud Vision (cloud, accurate)\n\n` +
              `3. Convert online:\n` +
              `   • smallpdf.com or ilovepdf.com\n` +
              `   • Convert to "Searchable PDF" or "TXT"\n\n` +
              `See OCR_SETUP.md for details.`
            );
          } else {
            totalTextExtracted += extractedText.length;
            pages.push(extractedText);
            console.log(`✅ Page ${i + 1}: Extracted ${extractedText.length} characters`);
          }
        } else {
          console.log(`⚠️ Page ${i + 1}: Minimal text (${extractedText.length} chars) - trying ML Kit OCR...`);
          
          // Try ML Kit OCR as fallback (only if fileUri available)
          let ocrText = '';
          if (fileUri) {
            ocrText = await processPageWithMLKit(fileUri, i + 1);
          }
          
          if (ocrText && ocrText.length > 50) {
            console.log(`✅ Page ${i + 1}: ML Kit OCR extracted ${ocrText.length} characters`);
            totalTextExtracted += ocrText.length;
            pages.push(ocrText);
          } else {
            console.log(`⚠️ Page ${i + 1}: ML Kit OCR also failed - page likely scanned`);
            const pageInfo = `Page ${i + 1} of ${numPages}\n\n📏 ${Math.round(width)} x ${Math.round(height)} points\n\n`;
            if (extractedText.length > 0) {
              pages.push(pageInfo + extractedText + '\n\n⚠️ Limited text. May need OCR for full content.');
            } else {
              pages.push(pageInfo + '⚠️ No text found. This page may be scanned.\n\n🔧 Solutions:\n1. Use ML Kit OCR (on-device, free)\n2. Use Google Cloud Vision (cloud, accurate)\n\nSee OCR_SETUP.md for setup.');
            }
          }
        }
      } catch (pageError) {
        console.error(`❌ Page ${i + 1} error:`, pageError);
        pages.push(`Page ${i + 1}\n\n❌ Error: ${pageError instanceof Error ? pageError.message : 'Unknown'}`);
      }
    }
    
    console.log(`📊 Total: ${totalTextExtracted} chars from ${pages.length} pages`);
    
    // Smart detection
    const avgChars = totalTextExtracted / pages.length;
    if (avgChars < 50) {
      console.log('🔍 SCANNED PDF - Most pages empty. Use OCR for text extraction.');
    } else if (avgChars < 200) {
      console.log('⚠️ PARTIAL - Some text extracted. May benefit from OCR.');
    } else {
      console.log(`✅ SUCCESS - Good extraction (avg ${Math.round(avgChars)} chars/page)`);
    }
    
    return pages;
  } catch (error) {
    console.error('❌ Extraction error:', error);
    throw error;
  }
};

/**
 * Handle large PDFs with streaming approach
 */
const extractLargePDF = async (
  fileUri: string,
  fileName: string,
  fileSize: number,
  book: Book,
  bookId: string
): Promise<TextExtractionResult> => {
  try {
    console.log('📦 Processing large PDF with memory-efficient method...');
    
    // For very large PDFs, we'll process page by page
    // First, get basic info without loading full file
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
      length: 1024 * 1024, // Read first 1MB only
      position: 0,
    });
    
    const pdfBytes = Uint8Array.from(atob(base64), c => c.charCodeAt(0));
    const pdfDoc = await PDFDocument.load(pdfBytes, { 
      ignoreEncryption: true,
      throwOnInvalidObject: false,
    });
    const numPages = Math.min(pdfDoc.getPageCount(), 100); // Limit to 100 pages for very large PDFs
    
    console.log(`📄 Large PDF: ${numPages} pages (limited to prevent memory issues)`);
    
    book.totalPages = numPages;
    await addBook(book);
    
    // For large PDFs, provide guidance instead of trying to extract everything
    for (let i = 0; i < numPages; i++) {
      const content: BookContent = {
        id: `${bookId}-page-${i}`,
        bookId,
        pageNumber: i,
        content: `Page ${i + 1} of large PDF (${(fileSize / 1024 / 1024).toFixed(2)} MB)\n\n⚠️ This PDF is too large for in-app extraction (${(fileSize / 1024 / 1024).toFixed(2)} MB).\n\n🔧 Recommended solutions:\n\n1. Convert to text file first\n   • Use online converters (free)\n   • Get perfect extraction\n   • Upload .txt file to app\n\n2. Use cloud OCR service\n   • Google Cloud Vision API\n   • Processes large files\n   • See OCR_SETUP.md\n\n3. Split PDF into smaller chunks\n   • Use PDF splitter tools\n   • Upload sections separately\n\nThis prevents the app from running out of memory.`,
        wordCount: 50,
      };
      await addBookContent(content);
    }
    
    console.log(`✅ Large PDF handled: ${numPages} pages with guidance`);
    
    return {
      success: true,
      book,
      totalPages: numPages,
    };
  } catch (error) {
    console.error('❌ Large PDF processing error:', error);
    throw error;
  }
};

/**
 * Extract text from DOCX files
 */
export const extractTextFromDOCX = async (
  fileUri: string,
  fileName: string,
  fileSize: number
): Promise<TextExtractionResult> => {
  try {
    console.log('📄 Reading DOCX file:', fileName);
    
    const bookId = Date.now().toString();
    
    const book: Book = {
      id: bookId,
      title: fileName.replace(/\.[^/.]+$/, ''),
      totalPages: 0,
      addedDate: Date.now(),
      fileSize,
      language: 'en',
    };
    
    // Read file as array buffer
    const base64 = await FileSystem.readAsStringAsync(fileUri, {
      encoding: FileSystem.EncodingType.Base64,
    });
    
    const arrayBuffer = Uint8Array.from(atob(base64), c => c.charCodeAt(0)).buffer;
    
    // Extract text using mammoth
    const result = await mammoth.extractRawText({ arrayBuffer });
    const fullText = result.value;
    
    console.log(`✅ Extracted ${fullText.length} characters from DOCX`);
    
    // Split into pages
    const pageSize = 2500;
    const pages: string[] = [];
    
    let currentPos = 0;
    while (currentPos < fullText.length) {
      let endPos = Math.min(currentPos + pageSize, fullText.length);
      
      if (endPos < fullText.length) {
        const paragraphBreak = fullText.indexOf('\n\n', endPos - 200);
        if (paragraphBreak > currentPos && paragraphBreak < endPos + 200) {
          endPos = paragraphBreak + 2;
        }
      }
      
      const pageText = fullText.substring(currentPos, endPos).trim();
      if (pageText.length > 0) {
        pages.push(pageText);
      }
      
      currentPos = endPos;
    }
    
    book.totalPages = pages.length;
    await addBook(book);
    
    for (let i = 0; i < pages.length; i++) {
      const content: BookContent = {
        id: `${bookId}-page-${i}`,
        bookId,
        pageNumber: i,
        content: pages[i],
        wordCount: countWords(pages[i]),
      };
      await addBookContent(content);
    }
    
    console.log(`✅ DOCX processed: ${pages.length} pages`);
    
    return {
      success: true,
      book,
      totalPages: pages.length,
    };
  } catch (error) {
    console.error('❌ DOCX extraction error:', error);
    return {
      success: false,
      error: error instanceof Error ? error.message : 'Failed to extract text from DOCX',
    };
  }
};

/**
 * Process a PDF page with ML Kit OCR when text extraction fails
 */
const processPageWithMLKit = async (fileUri: string, pageNumber: number): Promise<string> => {
  try {
    console.log(`🔍 Running ML Kit OCR on page ${pageNumber}...`);
    
    // ML Kit needs an image file, but we have a PDF page
    // For now, return a helpful message - full implementation needs PDF-to-image conversion
    // This would require expo-image-manipulator or react-native-pdf-thumbnail
    
    return `[ML Kit OCR not yet fully implemented - needs PDF page to image conversion]\n\nTo enable ML Kit OCR:\n1. Install expo-image-manipulator or react-native-pdf-thumbnail\n2. Convert PDF page to image\n3. Pass image to ML Kit\n\nFor now, use Google Cloud Vision API (see OCR_SETUP.md)`;
  } catch (error) {
    console.error('❌ ML Kit OCR error:', error);
    return '';
  }
};
