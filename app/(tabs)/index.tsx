import { IconSymbol } from '@/components/ui/icon-symbol';
import { extractTextFromFile, extractTextFromPDF, extractTextFromDOCX } from '@/services/ocr/text-extractor';
import { useBooksStore } from '@/store/books';
import { Book } from '@/types';
import * as DocumentPicker from 'expo-document-picker';
import { router } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    FlatList,
    Image,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';

export default function LibraryScreen() {
  const { books, loadBooks, addBook } = useBooksStore();
  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);
  const [processingStatus, setProcessingStatus] = useState('');

  useEffect(() => {
    loadBooksData();
  }, []);

  const loadBooksData = async () => {
    await loadBooks();
    setIsLoading(false);
  };

  const handleAddBook = async () => {
    try {
      setProcessingStatus('Selecting file...');
      
      const result = await DocumentPicker.getDocumentAsync({
        type: ['application/pdf', 'text/plain', 'text/*', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'application/msword'],
        copyToCacheDirectory: true,
      });

      if (result.canceled) {
        setProcessingStatus('');
        return;
      }

      const file = result.assets[0];
      const fileUri = file.uri;
      const fileName = file.name;
      const fileSize = file.size || 0;
      
      setIsProcessing(true);
      setProcessingStatus(`Processing ${fileName}...`);

      let extractionResult;

      // Check file type and process accordingly
      if (file.mimeType === 'application/pdf' || fileName.toLowerCase().endsWith('.pdf')) {
        setProcessingStatus('Extracting text from PDF...');
        extractionResult = await extractTextFromPDF(fileUri, fileName, fileSize);
      } else if (fileName.toLowerCase().endsWith('.docx') || fileName.toLowerCase().endsWith('.doc')) {
        setProcessingStatus('Extracting text from Word document...');
        extractionResult = await extractTextFromDOCX(fileUri, fileName, fileSize);
      } else {
        setProcessingStatus('Reading text file...');
        extractionResult = await extractTextFromFile(fileUri, fileName, fileSize);
      }

      if (extractionResult.success && extractionResult.book) {
        addBook(extractionResult.book);
        setProcessingStatus('');
        Alert.alert(
          'Success!', 
          `${extractionResult.book.title} added to library with ${extractionResult.totalPages} pages!`
        );
        await loadBooksData();
      } else {
        setProcessingStatus('');
        Alert.alert('Error', extractionResult.error || 'Failed to process file');
      }
    } catch (error) {
      console.error('Error picking document:', error);
      setProcessingStatus('');
      Alert.alert('Error', 'Failed to add book: ' + (error instanceof Error ? error.message : 'Unknown error'));
    } finally {
      setIsProcessing(false);
    }
  };

  const handleBookPress = (book: Book) => {
    // Navigate to reader
    router.push({
      pathname: '/(tabs)/reader',
      params: { bookId: book.id },
    });
  };

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString();
  };

  const renderBook = ({ item }: { item: Book }) => (
    <TouchableOpacity 
      style={styles.bookCard}
      onPress={() => handleBookPress(item)}
    >
      <View style={styles.bookCover}>
        {item.coverImage ? (
          <Image source={{ uri: item.coverImage }} style={styles.coverImage} />
        ) : (
          <IconSymbol name="book.fill" size={40} color="#666" />
        )}
      </View>
      
      <View style={styles.bookInfo}>
        <Text style={styles.bookTitle} numberOfLines={2}>
          {item.title}
        </Text>
        {item.author && (
          <Text style={styles.bookAuthor} numberOfLines={1}>
            {item.author}
          </Text>
        )}
        <Text style={styles.bookMeta}>
          Added: {formatDate(item.addedDate)}
        </Text>
        {item.lastOpenedDate && (
          <Text style={styles.bookMeta}>
            Last read: {formatDate(item.lastOpenedDate)}
          </Text>
        )}
      </View>
    </TouchableOpacity>
  );

  const renderEmpty = () => (
    <View style={styles.emptyContainer}>
      <IconSymbol name="books.vertical" size={80} color="#ccc" />
      <Text style={styles.emptyText}>No books in your library</Text>
      <Text style={styles.emptySubtext}>
        Tap the + button to add your first book
      </Text>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>My Library</Text>
        <TouchableOpacity 
          style={styles.addButton}
          onPress={handleAddBook}
          disabled={isProcessing}
        >
          <IconSymbol 
            name="plus.circle.fill" 
            size={32} 
            color={isProcessing ? '#ccc' : '#FFFFFF'} 
          />
        </TouchableOpacity>
      </View>

      {isProcessing && (
        <View style={styles.processingContainer}>
          <ActivityIndicator size="large" color="#007AFF" />
          <Text style={styles.processingText}>{processingStatus}</Text>
        </View>
      )}

      <FlatList
        data={books}
        renderItem={renderBook}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={renderEmpty}
        refreshing={isLoading}
        onRefresh={loadBooksData}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  headerTitle: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1a1a1a',
  },
  addButton: {
    padding: 8,
    backgroundColor: '#007AFF',
    borderRadius: 20,
  },
  listContent: {
    padding: 16,
  },
  bookCard: {
    flexDirection: 'row',
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  bookCover: {
    width: 80,
    height: 120,
    backgroundColor: '#f0f0f0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  coverImage: {
    width: '100%',
    height: '100%',
    borderRadius: 8,
  },
  bookInfo: {
    flex: 1,
    justifyContent: 'center',
  },
  bookTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1a1a1a',
    marginBottom: 4,
  },
  bookAuthor: {
    fontSize: 14,
    color: '#666',
    marginBottom: 8,
  },
  bookMeta: {
    fontSize: 12,
    color: '#999',
    marginTop: 2,
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingTop: 100,
  },
  emptyText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#666',
    marginTop: 20,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999',
    marginTop: 8,
    textAlign: 'center',
  },
  processingContainer: {
    padding: 20,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
    alignItems: 'center',
  },
  processingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#007AFF',
    fontWeight: '500',
  },
});
