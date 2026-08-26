const Tesseract = require('tesseract.js');
const fs = require('fs');
const logger = require('../utils/logger');

class OCRService {
  static async scanReceipt(filePath) {
    try {
      if (!fs.existsSync(filePath)) {
        throw new Error('Receipt image file was not found on the server.');
      }

      logger.info(`[OCRService] Running text recognition on uploaded file: ${filePath}`);
      const { data: { text } } = await Tesseract.recognize(filePath, 'eng', {
        logger: (m) => {
          if (m.status === 'recognizing text' && m.progress % 0.2 === 0) {
            logger.info(`[Tesseract OCR] ${m.status}: ${Math.round((m.progress || 0) * 100)}%`);
          }
        },
      });

      // File cleanup after processing
      try {
        if (fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
          logger.info(`[OCRService] Cleaned up temp upload file: ${filePath}`);
        }
      } catch (cleanErr) {
        logger.warn(`[OCRService Cleanup] Could not delete temp file: ${cleanErr.message}`);
      }

      const lines = text.split('\n').map((l) => l.trim()).filter((l) => l.length > 0);
      const merchant = lines[0] ? lines[0] : 'Scanned Merchant';

      // Match prices in INR like ₹1299.00, Rs. 450, 1050.50
      const amountMatches = text.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{2})?)/gi);
      let totalAmount = 0.0;

      if (amountMatches && amountMatches.length > 0) {
        const numbers = amountMatches
          .map((a) => parseFloat(a.replace(/[^0-9.]/g, '')))
          .filter((n) => !isNaN(n) && n > 0);
        if (numbers.length > 0) {
          totalAmount = Math.max(...numbers);
        }
      }

      let category = 'Groceries & Food';
      const textLower = text.toLowerCase();
      if (textLower.includes('gas') || textLower.includes('petrol') || textLower.includes('diesel') || textLower.includes('fuel') || textLower.includes('iocl') || textLower.includes('hpcl') || textLower.includes('bpcl')) {
        category = 'Transportation & Fuel';
      } else if (textLower.includes('cafe') || textLower.includes('starbucks') || textLower.includes('restaurant') || textLower.includes('zomato') || textLower.includes('swiggy') || textLower.includes('diner')) {
        category = 'Dining Out';
      } else if (textLower.includes('d-mart') || textLower.includes('reliance') || textLower.includes('trends') || textLower.includes('pantaloons') || textLower.includes('zudio') || textLower.includes('store')) {
        category = 'Shopping & Clothes';
      } else if (textLower.includes('pharmacy') || textLower.includes('apollo') || textLower.includes('medplus') || textLower.includes('1mg') || textLower.includes('medical')) {
        category = 'Healthcare & Medical';
      }

      return {
        rawText: text.substring(0, 500),
        merchant: merchant.substring(0, 30),
        amount: totalAmount,
        category,
        date: new Date(),
        confidence: 0.88,
      };
    } catch (error) {
      logger.warn(`[OCRService Error] Tesseract processing failed (${error.message}). Falling back to safe response.`);

      try {
        if (filePath && fs.existsSync(filePath)) {
          fs.unlinkSync(filePath);
        }
      } catch (e) {
        // Ignore
      }

      return {
        merchant: 'Uploaded Receipt',
        amount: 0.0,
        category: 'Groceries & Food',
        date: new Date(),
        confidence: 0.50,
        rawText: 'OCR extraction unavailable for this image format.',
      };
    }
  }
}

module.exports = OCRService;
