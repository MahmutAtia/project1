# Quick OCR Setup Guide (Optional - Only for Scanned PDFs)

## When Do You Need This?

**You DON'T need OCR if:**
- ✅ You only use text files (.txt) - Already works perfectly
- ✅ You only use digital PDFs (created from Word, Google Docs, etc.) - Already works with pdfjs-dist

**You NEED OCR if:**
- 📄 You have scanned documents (photos of pages)
- 📄 You have image-based PDFs (from scanners)
- 📄 The app shows "SCANNED PDF DETECTED" message

## Option 1: Google Cloud Vision (Recommended)

### Why Google Cloud Vision?
- ✅ Best accuracy (95-99%)
- ✅ Free tier: 1,000 pages/month
- ✅ Supports 100+ languages
- ✅ Handles complex layouts
- ✅ Already integrated in the code

### Setup Steps (5 minutes)

#### 1. Create Google Cloud Account
```
Visit: https://console.cloud.google.com
Click: "Get started for free"
Complete: Sign up process
```

#### 2. Enable Cloud Vision API
```
1. Go to: https://console.cloud.google.com/apis/library
2. Search: "Cloud Vision API"
3. Click: Enable
4. Wait: 30 seconds for activation
```

#### 3. Create API Key
```
1. Go to: https://console.cloud.google.com/apis/credentials
2. Click: "+ CREATE CREDENTIALS"
3. Select: "API Key"
4. Copy: Your new API key (starts with "AIza...")
5. (Optional) Click "Restrict Key" and limit to Cloud Vision API
```

#### 4. Add Key to Your App
```bash
# In your project root, create .env file:
echo 'EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY=AIzaYourKeyHere' > .env

# Or add to existing .env:
echo 'EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY=AIzaYourKeyHere' >> .env
```

#### 5. Restart the App
```bash
# Stop current app (Ctrl+C)
# Start again:
npm start
```

#### 6. Test It!
```
1. Upload a scanned PDF
2. App will automatically use OCR
3. Check console for "🔍 Using Google Cloud Vision OCR..."
4. See extracted text in reader!
```

### Pricing
```
Free Tier:  1,000 pages/month
After that: $1.50 per 1,000 pages
Example:    10,000 pages/month = $13.50
```

## Option 2: AWS Textract

### Why AWS Textract?
- ✅ Advanced features (tables, forms)
- ✅ High accuracy
- ✅ Free tier: 1,000 pages/month

### Setup Steps
```bash
# 1. Install AWS SDK
npm install aws-sdk

# 2. Get AWS credentials
# Visit: https://console.aws.amazon.com/iam/

# 3. Add to .env
echo 'AWS_ACCESS_KEY_ID=your-key' >> .env
echo 'AWS_SECRET_ACCESS_KEY=your-secret' >> .env
echo 'AWS_REGION=us-east-1' >> .env

# 4. Update ocr-service.ts to use AWS Textract
```

**Note:** AWS Textract code needs to be added to `ocr-service.ts`

## Option 3: No OCR (Use Digital Files Only)

### Convert Scanned PDFs to Digital
```
1. Use online tools:
   - Adobe Acrobat (Add OCR)
   - smallpdf.com (Free OCR)
   - ilovepdf.com (Free OCR)

2. Upload converted digital PDF
3. App extracts text with pdfjs-dist (no API needed)
```

### Convert to Text Files
```
1. Use online converters:
   - pdftotext.com
   - convertio.co
   
2. Upload .txt file
3. App reads perfectly (100% accuracy)
```

## Testing Your Setup

### Test 1: Check API Key
```bash
# In app console, you should see:
✅ Google Cloud Vision API key configured

# If you see:
❌ Google Cloud Vision API key not configured
# → Add key to .env file
```

### Test 2: Upload Scanned PDF
```
1. Find a scanned PDF (or scan a page with phone)
2. Upload to app
3. Check console:

Without OCR:
⚠️ Page 1: No text found (possibly scanned)
🔍 SCANNED PDF DETECTED

With OCR:
🔍 Using Google Cloud Vision OCR...
✅ OCR extracted 1234 characters
```

### Test 3: Check Extracted Text
```
1. Open book in reader
2. Navigate pages
3. See actual text from scanned document!
```

## Troubleshooting

### "API key not configured"
```bash
# Check .env file exists
ls -la .env

# Check content
cat .env

# Should show:
EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY=AIza...

# Restart app after adding key
```

### "API request failed"
```
Possible causes:
1. Invalid API key → Regenerate in Google Cloud Console
2. API not enabled → Enable Cloud Vision API
3. Billing not set up → Add payment method (free tier available)
4. Rate limit → Wait a minute and try again
```

### "Still showing placeholder text"
```
Check console for:
- ⚠️ SCANNED PDF DETECTED → OCR needed
- ❌ API key not configured → Add to .env
- 🔍 Using Google Cloud Vision → OCR working
```

## Cost Calculator

### Google Cloud Vision
```
Your Usage          Cost/Month
--------------      ----------
100 pages          $0 (free tier)
1,000 pages        $0 (free tier)
5,000 pages        $6.00
10,000 pages       $13.50
50,000 pages       $73.50
```

### Free Alternatives
```
Option                    Limit
--------------           -------
Convert to digital PDF   Unlimited (one-time manual work)
Use text files only      Unlimited (100% free)
Manual typing            Unlimited (time-consuming)
```

## When to Add OCR

**Add OCR now if:**
- 📚 You have many scanned books
- 📄 You regularly scan documents
- 💼 You need OCR for work/study
- ✅ Budget allows ($0-10/month)

**Skip OCR if:**
- 📖 You only read digital books
- 📝 You use text files
- 🆓 You want to stay free forever
- 🔄 You can convert files before upload

## Summary

**Without OCR:**
- ✅ Text files work perfectly (100% free)
- ✅ Digital PDFs work great (90-95% accuracy, free)
- ⚠️ Scanned PDFs show instructions

**With OCR:**
- ✅ Everything above, PLUS
- ✅ Scanned PDFs fully extracted (95-99% accuracy)
- ✅ Image-based documents readable
- 💰 1,000 pages/month free, then $1.50 per 1,000

**Recommendation:**
Start without OCR. Test with digital files. Add OCR later if you need it!

## Quick Reference

```bash
# Setup OCR in 3 commands:
echo 'EXPO_PUBLIC_GOOGLE_CLOUD_API_KEY=your-key' > .env
npm start
# Upload scanned PDF → OCR works automatically!
```

**Get API Key:** https://console.cloud.google.com/apis/credentials
**Free Tier:** 1,000 pages/month
**Code Location:** `services/ocr/ocr-service.ts` (already implemented!)
