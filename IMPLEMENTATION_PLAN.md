# 🎯 IMPLEMENTATION PLAN: Translation & AI Features

## Current Status

✅ **Backend Complete**
- Python FastAPI server ready
- PDF extraction (PyPDF2 + pdfplumber)
- OCR (Tesseract)
- Gemini AI integration
- Translation service
- API client created

## Next: Focus on Translation & AI UI

### Phase 1: Start Backend (5 minutes)

```bash
cd backend
chmod +x setup.sh
./setup.sh

# Edit .env and add GEMINI_API_KEY
nano .env

# Start server
source venv/bin/activate
python main.py
```

**Test**: http://localhost:8000

### Phase 2: Update PDF Extraction to Use Backend (15 minutes)

**File**: `app/(tabs)/index.tsx`

**Current**: Uses local text-extractor.ts (has encoding issues)
**New**: Use Python backend (robust, no encoding issues)

```typescript
// Replace local extraction with backend
import { backendAPI } from '@/services/backend-api';

const handleAddBook = async (result: DocumentPickerResult) => {
  if (result.canceled) return;
  
  const file = result.assets[0];
  setUploading(true);
  
  try {
    // Use backend for extraction
    const extraction = await backendAPI.extractPDF(
      file.uri,
      file.name,
      false  // use_ocr
    );
    
    if (!extraction.success) {
      throw new Error(extraction.error);
    }
    
    // Create book
    const book: Book = {
      id: Date.now().toString(),
      title: extraction.filename.replace(/\.[^/.]+$/, ''),
      totalPages: extraction.total_pages,
      addedDate: Date.now(),
      fileSize: file.size || 0,
      language: extraction.detected_language || 'en',
    };
    
    await addBook(book);
    
    // Store pages
    for (const page of extraction.pages) {
      await addBookContent({
        id: `${book.id}-page-${page.page_number}`,
        bookId: book.id,
        pageNumber: page.page_number,
        content: page.content,
        wordCount: page.word_count,
      });
    }
    
    Alert.alert('Success', `Extracted ${extraction.total_pages} pages!`);
    
  } catch (error) {
    Alert.alert('Error', error.message);
  } finally {
    setUploading(false);
  }
};
```

**Benefits**:
- No more gibberish text
- No encoding errors
- Better PDF support
- Automatic OCR fallback

### Phase 3: Add Translation Feature (30 minutes)

**Create**: `components/TranslationPanel.tsx`

```typescript
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, ActivityIndicator } from 'react-native';
import { backendAPI } from '@/services/backend-api';

interface Props {
  selectedText: string;
  onClose: () => void;
}

export function TranslationPanel({ selectedText, onClose }: Props) {
  const [targetLang, setTargetLang] = useState('tr');
  const [translation, setTranslation] = useState('');
  const [loading, setLoading] = useState(false);
  
  const languages = [
    { code: 'tr', name: 'Turkish' },
    { code: 'es', name: 'Spanish' },
    { code: 'fr', name: 'French' },
    { code: 'de', name: 'German' },
    { code: 'ar', name: 'Arabic' },
  ];
  
  const handleTranslate = async () => {
    setLoading(true);
    try {
      const result = await backendAPI.translate(
        selectedText,
        targetLang
      );
      
      if (result.success) {
        setTranslation(result.translated_text);
      } else {
        Alert.alert('Error', result.error);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Translate</Text>
      
      <Text style={styles.original}>{selectedText}</Text>
      
      <View style={styles.languageButtons}>
        {languages.map(lang => (
          <TouchableOpacity
            key={lang.code}
            style={[
              styles.langButton,
              targetLang === lang.code && styles.langButtonActive
            ]}
            onPress={() => setTargetLang(lang.code)}
          >
            <Text>{lang.name}</Text>
          </TouchableOpacity>
        ))}
      </View>
      
      <TouchableOpacity
        style={styles.translateButton}
        onPress={handleTranslate}
        disabled={loading}
      >
        {loading ? (
          <ActivityIndicator color="#fff" />
        ) : (
          <Text style={styles.buttonText}>Translate</Text>
        )}
      </TouchableOpacity>
      
      {translation && (
        <View style={styles.result}>
          <Text style={styles.translated}>{translation}</Text>
        </View>
      )}
    </View>
  );
}
```

**Add to reader.tsx**:

```typescript
import { TranslationPanel } from '@/components/TranslationPanel';

// In state
const [showTranslation, setShowTranslation] = useState(false);
const [selectedText, setSelectedText] = useState('');

// On text selection
const handleTextSelection = (text: string) => {
  setSelectedText(text);
  setShowTranslation(true);
};

// In render
{showTranslation && (
  <TranslationPanel
    selectedText={selectedText}
    onClose={() => setShowTranslation(false)}
  />
)}
```

### Phase 4: Add AI Assistant (45 minutes)

**Create**: `components/AIAssistant.tsx`

```typescript
import React, { useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, ScrollView } from 'react-native';
import { backendAPI } from '@/services/backend-api';

interface Props {
  pageContent: string;
  onClose: () => void;
}

export function AIAssistant({ pageContent, onClose }: Props) {
  const [mode, setMode] = useState<'explain' | 'summarize' | 'chat'>('explain');
  const [question, setQuestion] = useState('');
  const [response, setResponse] = useState('');
  const [loading, setLoading] = useState(false);
  const [chatHistory, setChatHistory] = useState([]);
  
  const handleExplain = async () => {
    setLoading(true);
    try {
      const result = await backendAPI.explainText(pageContent);
      if (result.success) {
        setResponse(result.response);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleSummarize = async () => {
    setLoading(true);
    try {
      const result = await backendAPI.summarizeText(pageContent, 150);
      if (result.success) {
        setResponse(result.response);
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  const handleChat = async () => {
    if (!question.trim()) return;
    
    setLoading(true);
    try {
      const result = await backendAPI.chatWithAI(
        pageContent,
        question,
        chatHistory
      );
      
      if (result.success) {
        setChatHistory([
          ...chatHistory,
          { role: 'user', content: question },
          { role: 'assistant', content: result.response }
        ]);
        setQuestion('');
      }
    } catch (error) {
      Alert.alert('Error', error.message);
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <View style={styles.container}>
      <Text style={styles.title}>AI Assistant</Text>
      
      <View style={styles.modeButtons}>
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'explain' && styles.modeBtnActive]}
          onPress={() => setMode('explain')}
        >
          <Text>Explain</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'summarize' && styles.modeBtnActive]}
          onPress={() => setMode('summarize')}
        >
          <Text>Summarize</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.modeBtn, mode === 'chat' && styles.modeBtnActive]}
          onPress={() => setMode('chat')}
        >
          <Text>Chat</Text>
        </TouchableOpacity>
      </View>
      
      {mode === 'explain' && (
        <TouchableOpacity style={styles.actionButton} onPress={handleExplain}>
          <Text>Explain This Page</Text>
        </TouchableOpacity>
      )}
      
      {mode === 'summarize' && (
        <TouchableOpacity style={styles.actionButton} onPress={handleSummarize}>
          <Text>Summarize This Page</Text>
        </TouchableOpacity>
      )}
      
      {mode === 'chat' && (
        <View>
          <ScrollView style={styles.chatHistory}>
            {chatHistory.map((msg, i) => (
              <View key={i} style={styles.message}>
                <Text style={styles.role}>{msg.role}:</Text>
                <Text>{msg.content}</Text>
              </View>
            ))}
          </ScrollView>
          
          <TextInput
            style={styles.input}
            value={question}
            onChangeText={setQuestion}
            placeholder="Ask a question about this page..."
            multiline
          />
          
          <TouchableOpacity style={styles.actionButton} onPress={handleChat}>
            <Text>Ask</Text>
          </TouchableOpacity>
        </View>
      )}
      
      {response && mode !== 'chat' && (
        <ScrollView style={styles.response}>
          <Text>{response}</Text>
        </ScrollView>
      )}
    </View>
  );
}
```

### Phase 5: Update Reader UI (20 minutes)

**File**: `app/(tabs)/reader.tsx`

Add floating action buttons:

```typescript
// Add AI button
<TouchableOpacity
  style={styles.aiButton}
  onPress={() => setShowAI(true)}
>
  <Iconicons name="sparkles" size={24} color="#fff" />
</TouchableOpacity>

// Add translate button (shows on text selection)
{selectedText && (
  <TouchableOpacity
    style={styles.translateButton}
    onPress={() => setShowTranslation(true)}
  >
    <Iconicons name="language" size={24} color="#fff" />
  </TouchableOpacity>
)}

// Modals
<Modal visible={showTranslation}>
  <TranslationPanel
    selectedText={selectedText}
    onClose={() => setShowTranslation(false)}
  />
</Modal>

<Modal visible={showAI}>
  <AIAssistant
    pageContent={currentPageContent}
    onClose={() => setShowAI(false)}
  />
</Modal>
```

## Timeline

| Phase | Task | Time | Status |
|-------|------|------|--------|
| 1 | Start backend | 5 min | ⏳ Ready to start |
| 2 | Update PDF extraction | 15 min | 🎯 Next |
| 3 | Translation UI | 30 min | 📝 Planned |
| 4 | AI Assistant | 45 min | 📝 Planned |
| 5 | Polish UI | 20 min | 📝 Planned |
| **Total** | | **~2 hours** | |

## Testing Checklist

### Backend Tests
- [ ] Health check works
- [ ] PDF extraction works
- [ ] Translation works
- [ ] AI explain works
- [ ] AI summarize works
- [ ] AI chat works

### Frontend Tests
- [ ] PDF upload uses backend
- [ ] No more gibberish text
- [ ] Translation panel shows
- [ ] Can translate selected text
- [ ] AI assistant opens
- [ ] Can get explanations
- [ ] Can get summaries
- [ ] Can chat about content

## Final Result

**What Users Get:**

1. **Upload PDF** → Perfect text extraction (no gibberish!)
2. **Select Text** → Translate to any language
3. **AI Button** → 
   - Explain complex parts
   - Get page summaries
   - Ask questions about content

**All powered by Python backend** → Robust, scalable, no encoding issues!

## Commands Reference

**Start Backend:**
```bash
cd backend
source venv/bin/activate
python main.py
```

**Start React Native:**
```bash
npm start
# Press 'a' for Android or 'i' for iOS
```

**Test Backend:**
```bash
curl http://localhost:8000/health
```

**Find Your IP:**
```bash
ifconfig | grep inet  # macOS/Linux
ipconfig  # Windows
```

## Ready to Start! 🚀

1. ✅ Backend created
2. ✅ API client ready
3. 🎯 **Next**: Start backend server
4. 🎯 **Then**: Update PDF extraction
5. 🎯 **Finally**: Build translation & AI UI

**Let's focus on the translation and AI features now!** 📚✨
