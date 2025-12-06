import { IconSymbol } from '@/components/ui/icon-symbol';
import { getBookPage } from '@/services/storage/database';
import { useBooksStore } from '@/store/books';
import { useReaderStore } from '@/store/reader';
import { useSettingsStore } from '@/store/settings';
import { backendAPI } from '@/services/backend-api';
import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Dimensions,
    Modal,
    ScrollView,
    StyleSheet,
    Text,
    TextInput,
    TouchableOpacity,
    View
} from 'react-native';

const { width } = Dimensions.get('window');

export default function ReaderScreen() {
  const params = useLocalSearchParams();
  const bookId = params.bookId as string;

  const { currentPage, setCurrentPage, setCurrentBook, currentBook } = useReaderStore();
  const { settings } = useSettingsStore();
  const { books } = useBooksStore();
  
  const [pageContent, setPageContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState(true);
  const [totalPages, setTotalPages] = useState(1);
  
  // Selection and AI features
  const [selectedText, setSelectedText] = useState('');
  const [selectionMode, setSelectionMode] = useState<'word' | 'paragraph' | 'page' | null>(null);
  const [showActionMenu, setShowActionMenu] = useState(false);
  const [showTranslation, setShowTranslation] = useState(false);
  const [showAIResponse, setShowAIResponse] = useState(false);
  const [showQuestionModal, setShowQuestionModal] = useState(false);
  const [translatedText, setTranslatedText] = useState('');
  const [aiResponse, setAIResponse] = useState('');
  const [userQuestion, setUserQuestion] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [targetLanguage, setTargetLanguage] = useState('tr'); // Turkish default
  
  // Paragraph selection
  const [paragraphs, setParagraphs] = useState<string[]>([]);
  const [selectedParagraphIndices, setSelectedParagraphIndices] = useState<number[]>([]);
  
  const [showFloatingButton, setShowFloatingButton] = useState(false);

  useEffect(() => {
    if (bookId) {
      loadBook();
    }
  }, [bookId]);

  useEffect(() => {
    if (bookId) {
      loadPage(currentPage);
    }
  }, [currentPage, bookId]);

  const loadBook = async () => {
    const book = books.find(b => b.id === bookId);
    if (book) {
      setCurrentBook(book);
      setTotalPages(book.totalPages || 1);
    }
  };

  const loadPage = async (page: number) => {
    if (!bookId) return;
    
    setIsLoading(true);
    try {
      const content = await getBookPage(bookId, page);
      if (content) {
        setPageContent(content.content);
        // Split into paragraphs
        const paras = content.content.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        setParagraphs(paras);
      } else {
        // Mock content for demonstration
        const mockContent = `This is page ${page + 1} content.\n\nTap on any word to translate it.\n\nSelect text to explain, summarize, or ask questions about it.`;
        setPageContent(mockContent);
        const paras = mockContent.split(/\n\s*\n/).filter(p => p.trim().length > 0);
        setParagraphs(paras);
      }
    } catch (error) {
      console.error('Error loading page:', error);
      setPageContent('Error loading page content.');
    } finally {
      setIsLoading(false);
      // Reset selections when changing page
      setSelectedText('');
      setSelectedParagraphIndices([]);
      setShowFloatingButton(false);
    }
  };

  const goToPreviousPage = () => {
    if (currentPage > 0) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages - 1) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Handle text selection from TextInput
  const handleTextSelection = (event: any) => {
    const { start, end } = event.nativeEvent.selection;
    
    if (start !== end) {
      const selected = pageContent.substring(start, end);
      setSelectedText(selected);
      setSelectionMode('word');
      setSelectedParagraphIndices([]); // Clear paragraph selection
      setShowFloatingButton(true);
    } else {
      // Only hide button if no paragraphs selected
      if (selectedParagraphIndices.length === 0) {
        setShowFloatingButton(false);
      }
    }
  };

  // Toggle paragraph selection
  const toggleParagraphSelection = (index: number) => {
    // Clear word selection when selecting paragraphs
    setSelectedText('');
    
    setSelectedParagraphIndices(prev => {
      const newSelection = prev.includes(index)
        ? prev.filter(i => i !== index)
        : [...prev, index].sort((a, b) => a - b);
      
      // Update selected text and show floating button
      if (newSelection.length > 0) {
        const selectedParas = newSelection.map(i => paragraphs[i]).join('\n\n');
        setSelectedText(selectedParas);
        setSelectionMode('paragraph');
        setShowFloatingButton(true);
      } else {
        setSelectedText('');
        setShowFloatingButton(false);
      }
      
      return newSelection;
    });
  };

  // Clear all selections
  const clearSelection = () => {
    setSelectedText('');
    setSelectedParagraphIndices([]);
    setShowFloatingButton(false);
    setSelectionMode(null);
  };

  // Handle long press - select full page
  const handleLongPress = () => {
    setSelectedText(pageContent);
    setSelectionMode('page');
    setShowActionMenu(true);
  };

  // Get word count
  const getWordCount = (text: string) => {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
  };

  // Translation
  const handleTranslate = async () => {
    if (!selectedText) return;
    
    setIsProcessing(true);
    setShowActionMenu(false);
    
    try {
      const result = await backendAPI.translate(selectedText, targetLanguage);
      
      if (result.success) {
        setTranslatedText(result.translated_text);
        setShowTranslation(true);
      } else {
        Alert.alert('Translation Error', result.error || 'Failed to translate');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'Translation failed');
    } finally {
      setIsProcessing(false);
      clearSelection(); // Clear after action
    }
  };

  // AI Explain
  const handleExplain = async () => {
    if (!selectedText) return;
    
    setIsProcessing(true);
    setShowActionMenu(false);
    
    try {
      const result = await backendAPI.explainText(selectedText);
      
      if (result.success) {
        setAIResponse(result.response);
        setShowAIResponse(true);
      } else {
        Alert.alert('AI Error', result.error || 'Failed to explain');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'AI explanation failed');
    } finally {
      setIsProcessing(false);
      clearSelection(); // Clear after action
    }
  };

  // AI Summarize
  const handleSummarize = async () => {
    const textToSummarize = selectedText || pageContent;
    const wordCount = getWordCount(textToSummarize);
    
    // Require minimum words for summary
    if (wordCount < 20) {
      Alert.alert('Too Short', 'Please select at least 20 words to summarize.');
      return;
    }
    
    setIsProcessing(true);
    setShowActionMenu(false);
    
    try {
      const result = await backendAPI.summarizeText(textToSummarize, 200);
      
      if (result.success) {
        setAIResponse(result.response);
        setShowAIResponse(true);
      } else {
        Alert.alert('AI Error', result.error || 'Failed to summarize');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'AI summary failed');
    } finally {
      setIsProcessing(false);
      clearSelection(); // Clear after action
    }
  };

  // Ask custom question
  const handleAskQuestion = () => {
    setShowActionMenu(false);
    setShowQuestionModal(true);
  };

  const submitQuestion = async () => {
    if (!userQuestion.trim()) {
      Alert.alert('Question Required', 'Please type a question.');
      return;
    }

    const contextText = selectedText || pageContent;
    
    setIsProcessing(true);
    setShowQuestionModal(false);
    
    try {
      const result = await backendAPI.chatWithAI(contextText, userQuestion, []);
      
      if (result.success) {
        setAIResponse(result.response);
        setShowAIResponse(true);
        setUserQuestion(''); // Clear for next time
      } else {
        Alert.alert('AI Error', result.error || 'Failed to answer question');
      }
    } catch (error) {
      Alert.alert('Error', error instanceof Error ? error.message : 'AI question failed');
    } finally {
      setIsProcessing(false);
      clearSelection(); // Clear after action
    }
  };

  if (!bookId) {
    return (
      <View style={styles.emptyContainer}>
        <IconSymbol name="book" size={80} color="#ccc" />
        <Text style={styles.emptyText}>Select a book to start reading</Text>
      </View>
    );
  }

  return (
    <View style={[styles.container, { backgroundColor: settings.backgroundColor }]}>
      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={goToPreviousPage} disabled={currentPage === 0}>
          <IconSymbol 
            name="chevron.left" 
            size={24} 
            color={currentPage === 0 ? '#ccc' : settings.textColor} 
          />
        </TouchableOpacity>
        
        <Text style={[styles.pageNumber, { color: settings.textColor }]}>
          Page {currentPage + 1} of {totalPages}
        </Text>
        
        <TouchableOpacity onPress={goToNextPage}>
          <IconSymbol name="chevron.right" size={24} color={settings.textColor} />
        </TouchableOpacity>
      </View>

      {/* Content */}
      <ScrollView 
        style={styles.contentContainer}
        contentContainerStyle={[
          styles.contentInner,
          {
            paddingHorizontal: settings.marginsHorizontal,
            paddingVertical: settings.marginsVertical,
          }
        ]}
      >
        {isLoading ? (
          <Text style={[styles.text, { color: settings.textColor }]}>
            Loading...
          </Text>
        ) : (
          <View style={styles.paragraphsWrapper}>
            {paragraphs.map((para, index) => (
              <TouchableOpacity
                key={index}
                activeOpacity={0.8}
                onPress={() => toggleParagraphSelection(index)}
                style={[
                  styles.paragraphBlock,
                  selectedParagraphIndices.includes(index) && styles.paragraphBlockSelected
                ]}
              >
                {/* TextInput for word selection inside paragraph */}
                <TextInput
                  multiline
                  editable={false}
                  value={para}
                  onSelectionChange={(e) => {
                    e.stopPropagation();
                    handleTextSelection(e);
                  }}
                  onPressIn={(e) => {
                    // Stop paragraph selection when tapping on text
                    e.stopPropagation();
                  }}
                  showSoftInputOnFocus={false}
                  contextMenuHidden={true}
                  style={[
                    styles.paragraphText,
                    {
                      fontFamily: settings.fontFamily === 'Merriweather' 
                        ? 'Merriweather_400Regular' 
                        : undefined,
                      fontSize: settings.fontSize,
                      color: selectedParagraphIndices.includes(index) 
                        ? '#007AFF' 
                        : settings.textColor,
                      lineHeight: settings.fontSize * 1.6,
                    }
                  ]}
                />
              </TouchableOpacity>
            ))}
          </View>
        )}
      </ScrollView>

      {/* Footer - Page controls */}
      <View style={styles.footer}>
        <TouchableOpacity 
          style={styles.footerButton}
          onPress={goToPreviousPage}
          disabled={currentPage === 0}
        >
          <IconSymbol 
            name="arrow.left" 
            size={20} 
            color={currentPage === 0 ? '#ccc' : '#007AFF'} 
          />
          <Text style={[
            styles.footerButtonText,
            { color: currentPage === 0 ? '#ccc' : '#007AFF' }
          ]}>
            Previous
          </Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.footerButton}
          onPress={goToNextPage}
          disabled={currentPage >= totalPages - 1}
        >
          <Text style={[
            styles.footerButtonText,
            { color: currentPage >= totalPages - 1 ? '#ccc' : '#007AFF' }
          ]}>
            Next
          </Text>
          <IconSymbol 
            name="arrow.right" 
            size={20} 
            color={currentPage >= totalPages - 1 ? '#ccc' : '#007AFF'} 
          />
        </TouchableOpacity>
      </View>

      {/* Floating AI Button - appears when text is selected */}
      {showFloatingButton && (
        <View style={styles.floatingButtonContainer}>
          <TouchableOpacity 
            style={styles.floatingButton}
            onPress={() => setShowActionMenu(true)}
          >
            <Text style={styles.floatingButtonIcon}>✨</Text>
            <Text style={styles.floatingButtonText}>
              {selectedParagraphIndices.length > 0 
                ? `${selectedParagraphIndices.length} ¶` 
                : `${getWordCount(selectedText)} words`}
            </Text>
          </TouchableOpacity>
          <TouchableOpacity 
            style={styles.floatingClearButton}
            onPress={clearSelection}
          >
            <Text style={styles.clearIcon}>✕</Text>
          </TouchableOpacity>
        </View>
      )}

      {/* Simple Action Menu */}
      <Modal
        visible={showActionMenu}
        transparent
        animationType="slide"
        onRequestClose={() => setShowActionMenu(false)}
      >
        <View style={styles.bottomSheetOverlay}>
          <TouchableOpacity 
            style={styles.bottomSheetBackground}
            activeOpacity={1}
            onPress={() => setShowActionMenu(false)}
          />
          
          <View style={styles.bottomSheet}>
            {/* Selection Info */}
            <View style={styles.selectionInfo}>
              <Text style={styles.selectionMode}>
                {selectionMode === 'word' && '📝 Word Selected'}
                {selectionMode === 'paragraph' && '📄 Paragraph Selected'}
                {selectionMode === 'page' && '📚 Full Page Selected'}
              </Text>
              <Text style={styles.wordCount}>
                {getWordCount(selectedText)} words
              </Text>
            </View>

            {selectedText.length < 150 ? (
              <Text style={styles.selectionPreview} numberOfLines={2}>
                "{selectedText}"
              </Text>
            ) : (
              <Text style={styles.selectionPreview} numberOfLines={2}>
                "{selectedText.substring(0, 70)}...{selectedText.substring(selectedText.length - 30)}"
              </Text>
            )}

            {/* Action Buttons */}
            <View style={styles.actionList}>
              <TouchableOpacity 
                style={styles.actionItem}
                onPress={handleTranslate}
              >
                <IconSymbol name="character.bubble" size={24} color="#007AFF" />
                <Text style={styles.actionText}>Translate</Text>
                <IconSymbol name="chevron.right" size={16} color="#ccc" />
              </TouchableOpacity>

              <View style={styles.actionDivider} />

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={handleExplain}
              >
                <IconSymbol name="lightbulb" size={24} color="#007AFF" />
                <Text style={styles.actionText}>Explain</Text>
                <IconSymbol name="chevron.right" size={16} color="#ccc" />
              </TouchableOpacity>

              {getWordCount(selectedText) >= 20 && (
                <>
                  <View style={styles.actionDivider} />
                  <TouchableOpacity 
                    style={styles.actionItem}
                    onPress={handleSummarize}
                  >
                    <IconSymbol name="doc.text" size={24} color="#007AFF" />
                    <Text style={styles.actionText}>Summarize</Text>
                    <IconSymbol name="chevron.right" size={16} color="#ccc" />
                  </TouchableOpacity>
                </>
              )}

              <View style={styles.actionDivider} />

              <TouchableOpacity 
                style={styles.actionItem}
                onPress={handleAskQuestion}
              >
                <IconSymbol name="questionmark.circle" size={24} color="#007AFF" />
                <Text style={styles.actionText}>Ask Question</Text>
                <IconSymbol name="chevron.right" size={16} color="#ccc" />
              </TouchableOpacity>
            </View>

            {/* Cancel Button */}
            <TouchableOpacity 
              style={styles.cancelBottomButton}
              onPress={() => setShowActionMenu(false)}
            >
              <Text style={styles.cancelBottomText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Question Modal */}
      <Modal
        visible={showQuestionModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowQuestionModal(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resultModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Ask a Question</Text>
              <TouchableOpacity onPress={() => setShowQuestionModal(false)}>
                <IconSymbol name="xmark" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <View style={styles.questionContainer}>
              {selectedText && (
                <View style={styles.contextPreview}>
                  <Text style={styles.sectionLabel}>About:</Text>
                  <Text style={styles.contextText} numberOfLines={3}>
                    {selectedText.substring(0, 150)}{selectedText.length > 150 ? '...' : ''}
                  </Text>
                </View>
              )}
              
              <Text style={styles.sectionLabel}>Your Question:</Text>
              <TextInput
                multiline
                value={userQuestion}
                onChangeText={setUserQuestion}
                placeholder="What would you like to know about this text?"
                placeholderTextColor="#999"
                autoFocus
                style={styles.questionInput}
              />
              
              <TouchableOpacity 
                style={styles.submitButton}
                onPress={submitQuestion}
              >
                <Text style={styles.submitButtonText}>Ask AI</Text>
              </TouchableOpacity>
              
              <TouchableOpacity 
                style={styles.cancelButtonSecondary}
                onPress={() => setShowQuestionModal(false)}
              >
                <Text style={styles.cancelButtonTextSecondary}>Cancel</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>

      {/* Translation Modal */}
      <Modal
        visible={showTranslation}
        transparent
        animationType="slide"
        onRequestClose={() => setShowTranslation(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resultModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Translation</Text>
              <TouchableOpacity onPress={() => setShowTranslation(false)}>
                <IconSymbol name="xmark" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              <Text style={styles.originalText}>{selectedText}</Text>
              <View style={styles.divider} />
              <Text style={styles.translatedText}>{translatedText}</Text>
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowTranslation(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* AI Response Modal */}
      <Modal
        visible={showAIResponse}
        transparent
        animationType="slide"
        onRequestClose={() => setShowAIResponse(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.resultModal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>AI Assistant</Text>
              <TouchableOpacity onPress={() => setShowAIResponse(false)}>
                <IconSymbol name="xmark" size={24} color="#666" />
              </TouchableOpacity>
            </View>
            
            <ScrollView style={styles.modalContent}>
              {selectedText && (
                <>
                  <Text style={styles.sectionLabel}>Selected Text:</Text>
                  <Text style={styles.originalText}>{selectedText}</Text>
                  <View style={styles.divider} />
                </>
              )}
              <Text style={styles.sectionLabel}>AI Response:</Text>
              <Text style={styles.aiResponseText}>{aiResponse}</Text>
            </ScrollView>
            
            <TouchableOpacity 
              style={styles.closeButton}
              onPress={() => setShowAIResponse(false)}
            >
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Processing Indicator */}
      {isProcessing && (
        <View style={styles.processingOverlay}>
          <View style={styles.processingCard}>
            <ActivityIndicator size="large" color="#007AFF" />
            <Text style={styles.processingText}>Processing...</Text>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingTop: 60,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  pageNumber: {
    fontSize: 16,
    fontWeight: '600',
  },
  contentContainer: {
    flex: 1,
  },
  contentInner: {
    flexGrow: 1,
  },
  text: {
    fontSize: 16,
    lineHeight: 26,
    textAlign: 'left',
  },
  paragraphsWrapper: {
    gap: 12,
  },
  paragraphBlock: {
    padding: 16,
    borderRadius: 8,
    backgroundColor: 'transparent',
    borderWidth: 2,
    borderColor: 'transparent',
  },
  paragraphBlockSelected: {
    backgroundColor: '#e7f3ff',
    borderColor: '#007AFF',
  },
  paragraphText: {
    fontSize: 16,
    lineHeight: 26,
    textAlign: 'left',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    backgroundColor: '#fff',
  },
  footerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  footerButtonText: {
    fontSize: 16,
    color: '#007AFF',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#f5f5f5',
  },
  emptyText: {
    fontSize: 18,
    color: '#666',
    marginTop: 20,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  
  // Bottom sheet styles
  bottomSheetOverlay: {
    flex: 1,
    justifyContent: 'flex-end',
  },
  bottomSheetBackground: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
  },
  bottomSheet: {
    backgroundColor: '#fff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 8,
    paddingBottom: 34,
    maxHeight: '70%',
  },
  selectionInfo: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#f0f0f0',
  },
  selectionMode: {
    fontSize: 14,
    fontWeight: '600',
    color: '#333',
  },
  wordCount: {
    fontSize: 13,
    color: '#666',
  },
  selectionPreview: {
    fontSize: 13,
    color: '#666',
    fontStyle: 'italic',
    paddingHorizontal: 20,
    paddingVertical: 12,
    lineHeight: 18,
  },
  actionList: {
    paddingHorizontal: 20,
    paddingTop: 8,
  },
  actionItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    gap: 16,
  },
  actionText: {
    flex: 1,
    fontSize: 16,
    color: '#000',
    fontWeight: '500',
  },
  actionDivider: {
    height: 1,
    backgroundColor: '#f0f0f0',
    marginLeft: 56,
  },
  cancelBottomButton: {
    marginHorizontal: 20,
    marginTop: 12,
    padding: 16,
    backgroundColor: '#f8f9fa',
    borderRadius: 12,
    alignItems: 'center',
  },
  cancelBottomText: {
    fontSize: 16,
    color: '#666',
    fontWeight: '600',
  },
  resultModal: {
    backgroundColor: '#fff',
    borderRadius: 20,
    width: '90%',
    maxWidth: 500,
    maxHeight: '80%',
    overflow: 'hidden',
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: '#000',
  },
  modalContent: {
    padding: 20,
    maxHeight: 400,
  },
  sectionLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#666',
    marginBottom: 8,
    textTransform: 'uppercase',
  },
  originalText: {
    fontSize: 16,
    color: '#333',
    marginBottom: 12,
    lineHeight: 24,
  },
  divider: {
    height: 1,
    backgroundColor: '#e0e0e0',
    marginVertical: 16,
  },
  translatedText: {
    fontSize: 18,
    color: '#000',
    lineHeight: 28,
    fontWeight: '500',
  },
  aiResponseText: {
    fontSize: 16,
    color: '#000',
    lineHeight: 26,
  },
  closeButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    alignItems: 'center',
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  closeButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  processingOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.3)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  processingCard: {
    backgroundColor: '#fff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    gap: 12,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  processingText: {
    fontSize: 16,
    color: '#333',
    fontWeight: '500',
  },
  questionContainer: {
    padding: 20,
  },
  contextPreview: {
    backgroundColor: '#f8f9fa',
    padding: 12,
    borderRadius: 8,
    marginBottom: 20,
  },
  contextText: {
    fontSize: 13,
    color: '#666',
    lineHeight: 20,
  },
  questionInput: {
    borderWidth: 1,
    borderColor: '#e9ecef',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    minHeight: 120,
    textAlignVertical: 'top',
    backgroundColor: '#fff',
    marginBottom: 16,
  },
  submitButton: {
    backgroundColor: '#007AFF',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginBottom: 12,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  cancelButtonSecondary: {
    padding: 12,
    alignItems: 'center',
  },
  cancelButtonTextSecondary: {
    fontSize: 15,
    color: '#666',
  },
  // Paragraph selection styles
  paragraphContainer: {
    gap: 16,
  },
  paragraphCard: {
    backgroundColor: '#fafafa',
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: '#e0e0e0',
    overflow: 'hidden',
    marginBottom: 4,
  },
  paragraphCardSelected: {
    backgroundColor: '#e7f3ff',
    borderColor: '#007AFF',
  },
  paragraphHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    backgroundColor: '#f0f0f0',
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  paragraphHeaderText: {
    fontSize: 13,
    fontWeight: '600',
    color: '#666',
  },
  paragraphHeaderTextSelected: {
    color: '#007AFF',
  },
  paragraphTextContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    padding: 14,
    gap: 4,
  },
  wordContainer: {
    marginRight: 2,
  },
  wordText: {
    fontSize: 16,
    lineHeight: 28,
    color: '#333',
  },
  wordTextSelected: {
    backgroundColor: '#FFD60A',
    paddingHorizontal: 3,
    paddingVertical: 1,
    borderRadius: 3,
    fontWeight: '500',
    color: '#000',
  },
  selectionBadge: {
    position: 'absolute',
    top: 8,
    right: 8,
    zIndex: 10,
  },
  // Clear button
  clearButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  clearButtonText: {
    fontSize: 14,
    color: '#666',
    fontWeight: '500',
  },
  // Floating AI button
  floatingButtonContainer: {
    position: 'absolute',
    bottom: 90,
    right: 20,
    flexDirection: 'row',
    gap: 8,
  },
  floatingButton: {
    backgroundColor: '#007AFF',
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingHorizontal: 18,
    paddingVertical: 12,
    borderRadius: 24,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  floatingButtonText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: '600',
  },
  floatingButtonIcon: {
    color: '#fff',
    fontSize: 18,
  },
  floatingClearButton: {
    backgroundColor: '#fff',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  clearIcon: {
    fontSize: 20,
    color: '#666',
    fontWeight: 'bold',
  },
});
