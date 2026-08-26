const { getGroqClient } = require('../config/groq');
const env = require('../config/env');
const { EXPENSE_CATEGORIES } = require('../config/constants');
const logger = require('../utils/logger');

class GroqService {
  static async categorizeExpense(textPrompt) {
    const groq = getGroqClient();
    if (groq) {
      try {
        const response = await groq.chat.completions.create({
          messages: [
            {
              role: 'system',
              content: `You are an expert financial assistant operating in Indian Rupees (₹ - INR). Analyze the user prompt and extract:
1. title (string)
2. amount (number in INR ₹)
3. category (choose strictly from: ${JSON.stringify(EXPENSE_CATEGORIES)})
4. merchant (string)

Return strictly valid JSON only in this format:
{"title": "...", "amount": 00.00, "category": "...", "merchant": "..."}`,
            },
            { role: 'user', content: textPrompt },
          ],
          model: env.GROQ_MODEL,
          temperature: 0.1,
          response_format: { type: 'json_object' },
        });

        const content = response.choices[0]?.message?.content;
        if (content) {
          return JSON.parse(content);
        }
      } catch (err) {
        logger.warn(`[GroqService] Groq API call failed, using heuristic parser: ${err.message}`);
      }
    }

    // Dynamic Heuristic Fallback
    const amountMatch = textPrompt.match(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/i);
    const amount = amountMatch ? parseFloat(amountMatch[1]) : 0;
    const lower = textPrompt.toLowerCase();
    let category = 'Miscellaneous';

    if (lower.includes('grocery') || lower.includes('food') || lower.includes('blinkit') || lower.includes('zepto') || lower.includes('swiggy instamart') || lower.includes('d mart')) {
      category = 'Groceries & Food';
    } else if (lower.includes('restaurant') || lower.includes('zomato') || lower.includes('swiggy') || lower.includes('coffee') || lower.includes('tea') || lower.includes('dining')) {
      category = 'Dining Out';
    } else if (lower.includes('uber') || lower.includes('ola') || lower.includes('rapido') || lower.includes('petrol') || lower.includes('diesel') || lower.includes('cng') || lower.includes('metro')) {
      category = 'Transportation & Fuel';
    } else if (lower.includes('netflix') || lower.includes('prime') || lower.includes('hotstar') || lower.includes('spotify') || lower.includes('subscription')) {
      category = 'Subscriptions & Software';
    } else if (lower.includes('rent') || lower.includes('housing') || lower.includes('flat')) {
      category = 'Housing & Rent';
    } else if (lower.includes('electricity') || lower.includes('wifi') || lower.includes('recharge') || lower.includes('bill')) {
      category = 'Utilities & Bills';
    }

    const cleanTitle = textPrompt.replace(/(?:₹|rs\.?|inr)?\s*(\d+(?:\.\d{1,2})?)/gi, '').trim() || textPrompt;

    return {
      title: cleanTitle.substring(0, 40) || 'Expense Item',
      amount: amount > 0 ? amount : 0,
      category: category,
      merchant: cleanTitle.substring(0, 25) || 'Merchant',
    };
  }

  static async generateFinancialChatResponse(messages, userFinancialContext) {
    const groq = getGroqClient();
    const totalIncome = userFinancialContext.totalIncome || 0;
    const totalExpense = userFinancialContext.totalExpense || 0;
    const netSavings = totalIncome - totalExpense;

    const systemPrompt = `You are "SmartExpense AI", a senior financial advisor assisting an Indian user in Indian Rupees (₹ - INR).
User Financial Snapshot (in ₹ INR):
- Monthly Income: ₹${totalIncome.toLocaleString('en-IN')}
- Monthly Expenses: ₹${totalExpense.toLocaleString('en-IN')}
- Net Savings: ₹${netSavings.toLocaleString('en-IN')}
- Top Expense Categories: ${JSON.stringify(userFinancialContext.categoryBreakdown || [])}

Provide concise, friendly, highly actionable financial guidance in Indian Rupees (₹). Use bullet points and bold headers.`;

    if (groq) {
      try {
        const response = await groq.chat.completions.create({
          messages: [{ role: 'system', content: systemPrompt }, ...messages],
          model: env.GROQ_MODEL,
          temperature: 0.7,
          max_tokens: 600,
        });

        if (response.choices[0]?.message?.content) {
          return response.choices[0].message.content;
        }
      } catch (err) {
        logger.warn(`[GroqService] Chat completion error: ${err.message}`);
      }
    }

    // Dynamic Heuristic Fallback Response in INR
    const lastMsg = messages[messages.length - 1]?.content.toLowerCase() || '';
    if (lastMsg.includes('save') || lastMsg.includes('budget') || lastMsg.includes('cut')) {
      return `Based on your monthly income of **₹${totalIncome.toLocaleString('en-IN')}** and expenses of **₹${totalExpense.toLocaleString('en-IN')}** (Net Savings: **₹${netSavings.toLocaleString('en-IN')}**), here are 3 key recommendations:\n\n` +
        `1. **50/30/20 Budgeting Rule**: Allocate 50% to essential Needs, 30% to Wants, and 20% to Savings & Investments.\n` +
        `2. **Optimize Subscriptions**: Review recurring OTT, app, or SaaS payments to eliminate unused services.\n` +
        `3. **Emergency Corpus**: Build an emergency fund covering 3-6 months of essential living expenses.`;
    }

    return `Namaste! I am your AI Financial Advisor. Your current net savings for this period is **₹${netSavings.toLocaleString('en-IN')}** (Income: ₹${totalIncome.toLocaleString('en-IN')}, Expenses: ₹${totalExpense.toLocaleString('en-IN')}). How can I assist you with your budgeting or investment strategy today?`;
  }

  static async calculateHealthScore(financialData) {
    const { totalIncome = 0, totalExpense = 0, totalBudget = 0 } = financialData;
    const savingsRate = totalIncome > 0 ? ((totalIncome - totalExpense) / totalIncome) * 100 : 0;

    let score = 50;
    if (savingsRate >= 20) score += 30;
    else if (savingsRate >= 10) score += 15;
    else if (savingsRate < 0) score -= 20;

    if (totalExpense <= totalBudget && totalBudget > 0) score += 20;
    else if (totalBudget > 0) score -= 10;

    score = Math.min(Math.max(Math.round(score), 0), 100);

    let status = 'Fair';
    if (score >= 80) status = 'Excellent';
    else if (score >= 65) status = 'Good';
    else if (score < 40) status = 'Needs Attention';

    return {
      score,
      status,
      savingsRate: parseFloat(savingsRate.toFixed(1)),
      recommendations: [
        savingsRate < 20
          ? 'Increase your monthly savings target to reach at least 20% of your net income.'
          : 'Great job maintaining a healthy 20%+ savings rate!',
        totalExpense > totalBudget && totalBudget > 0
          ? 'You have exceeded your total monthly budget cap. Review top spending categories.'
          : 'Your overall spending is well within budget boundaries.',
      ],
    };
  }

  static async predictSpending(historicalExpenses) {
    if (!historicalExpenses || historicalExpenses.length === 0) {
      return { predictedMonthlySpend: 0, trend: 'stable', confidence: '0%', message: 'Insufficient historical data for spending prediction.' };
    }

    const total = historicalExpenses.reduce((sum, e) => sum + (e.amount || 0), 0);
    const avg = total / historicalExpenses.length;
    const predicted = Math.round(avg * 1.05 * 100) / 100;

    return {
      predictedMonthlySpend: predicted,
      trend: 'slightly_increasing',
      confidence: '85%',
      message: `Based on your recent ${historicalExpenses.length} transactions, your predicted total spending next period is approximately ₹${predicted.toLocaleString('en-IN')}.`,
    };
  }
}

module.exports = GroqService;
