import React, { useState, useRef, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import api from '../services/api';
import { formatCurrency } from '../utils/formatters';
import { Bot, Send, Sparkles, Activity, TrendingUp, IndianRupee, Zap } from 'lucide-react';

export const AIAssistant = () => {
  const messagesEndRef = useRef(null);
  const [messages, setMessages] = useState([
    {
      sender: 'ai',
      content: `🇮🇳 नमस्ते! I am **SmartExpense AI**, your personal Indian Rupee (₹) financial advisor powered by **Groq Llama-3.3-70B**.\n\nI can help you:\n• 📊 Optimize your monthly budget in ₹\n• 💰 Plan savings goals (e.g., Emergency Fund, Home Loan EMI)\n• 🔍 Identify unnecessary subscriptions to cut\n• 📈 Forecast next month's spending\n\nAsk me anything about your ₹ INR finances!`,
    },
  ]);
  const [inputMsg, setInputMsg] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const { data: healthScore } = useQuery({
    queryKey: ['financialHealthScore'],
    queryFn: async () => {
      const res = await api.get('/ai/health-score');
      return res.data.data;
    },
  });

  const { data: prediction } = useQuery({
    queryKey: ['spendingPrediction'],
    queryFn: async () => {
      const res = await api.get('/ai/predict-spending');
      return res.data.data;
    },
  });

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!inputMsg.trim()) return;

    const userMsg = { sender: 'user', content: inputMsg };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInputMsg('');
    setIsTyping(true);

    try {
      const apiPayload = updatedMessages.map((m) => ({
        role: m.sender === 'user' ? 'user' : 'assistant',
        content: m.content,
      }));

      const res = await api.post('/ai/chat', { messages: apiPayload });
      setMessages([...updatedMessages, { sender: 'ai', content: res.data.data.message }]);
    } catch (err) {
      setMessages([
        ...updatedMessages,
        { sender: 'ai', content: '⚠️ Apologies, I encountered a temporary connection issue. Please try again in a moment.' },
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  const healthColor = (score) => {
    if (score >= 80) return 'text-emerald-400';
    if (score >= 60) return 'text-yellow-400';
    return 'text-rose-400';
  };

  const healthBorderColor = (score) => {
    if (score >= 80) return 'border-emerald-500';
    if (score >= 60) return 'border-yellow-500';
    return 'border-rose-500';
  };

  const score = healthScore?.score || 75;

  const quickPrompts = [
    'How can I reduce my monthly expenses?',
    'What should my emergency fund target be?',
    'Analyze my spending patterns',
    'Give me savings tips for ₹50,000/month salary',
  ];

  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2">
          <h1 className="text-2xl md:text-3xl font-extrabold gradient-heading">
            AI Financial Hub
          </h1>
          <span className="flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-pink-100 text-pink-700 dark:bg-pink-500/20 dark:text-pink-300 border border-pink-300 dark:border-pink-500/30">
            <Zap className="w-3.5 h-3.5" /> Groq Llama-3
          </span>
        </div>
        <p className="text-xs md:text-sm text-slate-500 dark:text-slate-400 mt-1 font-medium">Real-time financial health score, ₹ INR spending predictions, and interactive AI advisor.</p>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Health Score */}
        <div className="glass-card-3d p-6 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
              <Activity className="w-5 h-5 text-indigo-400" />
              Financial Health Score
            </h2>
            <span className={`text-xs font-bold px-2.5 py-1 rounded-full bg-slate-900/80 border ${healthBorderColor(score)} ${healthColor(score)}`}>
              {healthScore?.status || 'Good'}
            </span>
          </div>

          <div className="flex items-center gap-5">
            <div className={`relative w-24 h-24 rounded-full border-8 ${healthBorderColor(score)} flex items-center justify-center flex-shrink-0`}
              style={{ boxShadow: `0 0 20px rgba(${score >= 80 ? '16, 185, 129' : score >= 60 ? '245, 158, 11' : '239, 68, 68'}, 0.3)` }}>
              <span className={`text-3xl font-extrabold ${healthColor(score)}`}>{score}</span>
            </div>
            <div className="space-y-1.5 text-sm">
              <p className="text-slate-300">
                Savings Rate: <strong className={healthColor(score)}>{healthScore?.savingsRate || 20}%</strong>
              </p>
              <p className="text-xs text-slate-400 leading-relaxed">
                {healthScore?.recommendations?.[0] || 'Maintain disciplined monthly savings habits to improve your score.'}
              </p>
            </div>
          </div>
        </div>

        {/* Spending Prediction */}
        <div className="glass-card-3d p-6 space-y-4">
          <h2 className="text-base font-bold text-slate-200 flex items-center gap-2">
            <TrendingUp className="w-5 h-5 text-purple-400" />
            Next Month Forecast (₹)
          </h2>
          <p className="text-4xl font-extrabold text-purple-400">
            {formatCurrency(prediction?.predictedMonthlySpend || 0)}
          </p>
          <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs text-slate-400 leading-relaxed">
            <IndianRupee className="w-3.5 h-3.5 inline mr-1 text-emerald-400" />
            {prediction?.message || 'Based on your recent ₹ INR transaction behavior over the past 3 months.'}
          </div>
        </div>
      </div>

      {/* Chat Window */}
      <div className="glass-card-3d flex flex-col overflow-hidden" style={{ height: '520px' }}>
        {/* Chat Header */}
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between bg-slate-900/60">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-gradient-to-tr from-indigo-600 via-purple-600 to-pink-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
              <Bot className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-sm text-slate-200">SmartExpense AI Advisor</h3>
              <p className="text-[11px] text-emerald-400 font-semibold flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping inline-block"></span>
                Groq Llama-3.3-70B · ₹ INR Mode Active
              </p>
            </div>
          </div>
          <Sparkles className="w-4 h-4 text-yellow-400 animate-pulse" />
        </div>

        {/* Quick Prompts */}
        <div className="px-4 py-2.5 border-b border-slate-800/60 flex gap-2 overflow-x-auto no-scrollbar bg-slate-900/40">
          {quickPrompts.map((prompt, i) => (
            <button
              key={i}
              onClick={() => setInputMsg(prompt)}
              className="text-[11px] whitespace-nowrap px-3 py-1.5 rounded-full bg-indigo-950/80 text-indigo-300 border border-indigo-800/60 hover:bg-indigo-600/50 hover:text-white transition-all font-medium flex-shrink-0"
            >
              {prompt}
            </button>
          ))}
        </div>

        {/* Messages */}
        <div className="flex-1 p-4 overflow-y-auto space-y-4">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.sender === 'ai' && (
                <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center mr-2 flex-shrink-0 mt-1 shadow-md">
                  <Bot className="w-3.5 h-3.5 text-white" />
                </div>
              )}
              <div
                className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm leading-relaxed whitespace-pre-line ${
                  m.sender === 'user'
                    ? 'bg-gradient-to-br from-indigo-600 via-purple-600 to-pink-600 text-white rounded-br-none shadow-lg shadow-indigo-500/20'
                    : 'bg-slate-900/90 border border-slate-700/80 text-slate-200 rounded-bl-none'
                }`}
              >
                {m.content}
              </div>
            </div>
          ))}

          {isTyping && (
            <div className="flex justify-start items-center gap-2">
              <div className="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 flex items-center justify-center shadow-md">
                <Bot className="w-3.5 h-3.5 text-white" />
              </div>
              <div className="bg-slate-900/90 border border-slate-700/80 px-4 py-3 rounded-2xl rounded-bl-none flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-indigo-400 animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-2 h-2 rounded-full bg-pink-400 animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
            </div>
          )}
          <div ref={messagesEndRef}></div>
        </div>

        {/* Input Bar */}
        <form onSubmit={handleSendMessage} className="p-3 border-t border-slate-800/80 flex gap-2 bg-slate-900/60">
          <input
            type="text"
            value={inputMsg}
            onChange={(e) => setInputMsg(e.target.value)}
            placeholder="Ask AI: 'How can I save ₹5,000 more this month?'..."
            className="flex-1 bg-slate-900/90 border border-slate-700/80 rounded-xl px-4 py-2.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 transition-all"
          />
          <button
            type="submit"
            disabled={isTyping || !inputMsg.trim()}
            className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-bold transition-all shadow-md shadow-indigo-500/30 disabled:opacity-40 hover:scale-105"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};
