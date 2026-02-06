import { useState, useCallback } from 'react';
import Groq from 'groq-sdk';
import { AnalysisResult } from '@/types/analysis';

interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

interface UseChatOptions {
  context?: {
    metrics?: AnalysisResult['metrics'];
    topProducts?: string[];
  };
}

export function useGroqChat(options: UseChatOptions = {}) {
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const sendMessage = useCallback(async (content: string) => {
    const userMessage: ChatMessage = { role: 'user', content };
    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      // Initialize Groq
      const groq = new Groq({
        apiKey: import.meta.env.VITE_GROQ_API_KEY,
        dangerouslyAllowBrowser: true, // Required for client-side usage
      });

      // Build system prompt with context
      let systemPrompt = `You are an expert retail analytics advisor named "Forge AI". You help business owners and managers understand their sales data and make data-driven decisions.

Your expertise includes:
- Sales trend analysis and forecasting
- Product performance optimization
- Pricing strategy recommendations
- Inventory management insights
- Customer behavior patterns
- Regional market analysis

Guidelines:
- Be concise but thorough
- Use specific numbers when referencing data
- Provide actionable recommendations
- Explain complex concepts in simple terms
- Be encouraging but realistic about challenges
- Format responses with markdown for clarity (headers, bullets, bold)`;

      if (options.context?.metrics) {
        systemPrompt += `

CURRENT DATA CONTEXT:
- Total Revenue: $${options.context.metrics.totalRevenue?.toLocaleString() || 'N/A'}
- Total Sales: ${options.context.metrics.totalSales?.toLocaleString() || 'N/A'} units
- Total Profit: $${options.context.metrics.totalProfit?.toLocaleString() || 'N/A'}
- Average Price: $${options.context.metrics.avgPrice?.toFixed(2) || 'N/A'}
- Average Rating: ${options.context.metrics.avgRating?.toFixed(2) || 'N/A'}/5
Top Products: ${options.context.topProducts?.join(', ') || 'Data not loaded yet'}`;
      }

      // Build conversation messages for Groq
      const groqMessages = [
        { role: 'system' as const, content: systemPrompt },
        ...messages.map(msg => ({
          role: msg.role as 'user' | 'assistant',
          content: msg.content,
        })),
        { role: 'user' as const, content },
      ];

      // Stream the response
      const stream = await groq.chat.completions.create({
        model: 'llama-3.3-70b-versatile', // Fast and smart
        // Alternative models:
        // 'llama-3.1-70b-versatile' - More stable
        // 'mixtral-8x7b-32768' - Larger context window
        messages: groqMessages,
        stream: true,
        temperature: 0.7,
        max_tokens: 2048,
      });

      let assistantContent = '';

      // Add initial assistant message
      setMessages(prev => [...prev, { role: 'assistant', content: '' }]);

      // Stream chunks
      for await (const chunk of stream) {
        const delta = chunk.choices[0]?.delta?.content;

        if (delta) {
          assistantContent += delta;

          setMessages(prev => {
            const newMessages = [...prev];
            newMessages[newMessages.length - 1] = {
              role: 'assistant',
              content: assistantContent,
            };
            return newMessages;
          });
        }
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to send message';
      setMessages(prev => [
        ...prev,
        {
          role: 'assistant',
          content: `Sorry, I encountered an error: ${errorMessage}. Please try again.`,
        },
      ]);
      console.error('Chat error:', err);
    } finally {
      setIsLoading(false);
    }
  }, [messages, options.context]);

  const clearMessages = useCallback(() => {
    setMessages([]);
  }, []);

  return { messages, isLoading, sendMessage, clearMessages };
}
