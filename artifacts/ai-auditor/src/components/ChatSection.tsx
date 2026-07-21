import { useState, useRef, useEffect } from 'react';
import { Send, Loader2, Bot, User } from 'lucide-react';
import { useSendChatMessage } from '@workspace/api-client-react';
import { ChatMessage, ChatMessageRole } from '@workspace/api-client-react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';

interface ChatSectionProps {
  sessionId: string;
  apiKey: string | null;
}

export function ChatSection({ sessionId, apiKey }: ChatSectionProps) {
  const [history, setHistory] = useState<ChatMessage[]>([]);
  const [message, setMessage] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);
  
  const chatMutation = useSendChatMessage();

  // Scroll to bottom when history changes
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [history, chatMutation.isPending]);

  const handleSend = (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!message.trim() || chatMutation.isPending) return;

    const userMessage: ChatMessage = {
      role: ChatMessageRole.user,
      content: message.trim()
    };

    // Optimistically add user message
    const currentHistory = [...history];
    setHistory([...currentHistory, userMessage]);
    setMessage('');

    chatMutation.mutate(
      { 
        data: { 
          sessionId, 
          message: userMessage.content, 
          history: currentHistory,
          apiKey 
        } 
      },
      {
        onSuccess: (data) => {
          setHistory(prev => [
            ...prev, 
            { role: ChatMessageRole.assistant, content: data.reply }
          ]);
        },
        onError: () => {
          // On error, we could remove the user message or show an error
          // For simplicity, we append an error message from assistant
          setHistory(prev => [
            ...prev,
            { role: ChatMessageRole.assistant, content: "ОШИБКА: Ошибка связи с агентом. Попробуйте еще раз." }
          ]);
        }
      }
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto mt-16 flex flex-col h-[600px] border border-border/50 bg-card/30 rounded-xl overflow-hidden backdrop-blur-md shadow-2xl">
      <div className="p-4 border-b border-border/50 bg-card/80 flex items-center gap-3">
        <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
        <h3 className="font-mono font-bold text-sm tracking-widest text-foreground">
          ТЕРМИНАЛ КОНСУЛЬТАНТА // СЕССИЯ АКТИВНА
        </h3>
      </div>

      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        <div className="space-y-6 max-w-3xl mx-auto pb-4">
          {history.length === 0 && (
            <div className="text-center text-muted-foreground/60 my-10 font-mono text-sm">
              <Bot className="w-12 h-12 mx-auto mb-4 opacity-20" />
              <p>Задайте дополнительные вопросы по результатам аудита.</p>
              <p className="mt-2 text-xs">Пример: "Как именно внедрить агента продаж?"</p>
            </div>
          )}

          {history.map((msg, idx) => (
            <div 
              key={idx} 
              className={`flex gap-4 ${msg.role === ChatMessageRole.user ? 'justify-end' : 'justify-start'}`}
            >
              {msg.role === ChatMessageRole.assistant && (
                <div className="w-8 h-8 rounded shrink-0 bg-primary/20 flex items-center justify-center border border-primary/30 mt-1">
                  <Bot className="w-5 h-5 text-primary" />
                </div>
              )}
              
              <div 
                className={`max-w-[85%] rounded-lg px-5 py-4 ${
                  msg.role === ChatMessageRole.user 
                    ? 'bg-secondary border border-border/50 text-foreground' 
                    : 'bg-card border border-border shadow-md text-foreground'
                }`}
              >
                {msg.role === ChatMessageRole.user ? (
                  <p className="whitespace-pre-wrap">{msg.content}</p>
                ) : (
                  <div className="prose prose-invert prose-sm max-w-none prose-p:leading-relaxed prose-pre:bg-background prose-pre:border prose-pre:border-border">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {msg.content}
                    </ReactMarkdown>
                  </div>
                )}
              </div>

              {msg.role === ChatMessageRole.user && (
                <div className="w-8 h-8 rounded shrink-0 bg-secondary flex items-center justify-center border border-border/50 mt-1">
                  <User className="w-5 h-5 text-muted-foreground" />
                </div>
              )}
            </div>
          ))}

          {chatMutation.isPending && (
            <div className="flex gap-4 justify-start">
              <div className="w-8 h-8 rounded shrink-0 bg-primary/20 flex items-center justify-center border border-primary/30 mt-1">
                <Bot className="w-5 h-5 text-primary" />
              </div>
              <div className="bg-card border border-border shadow-md rounded-lg px-5 py-4 flex items-center gap-2">
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                <span className="w-1.5 h-1.5 bg-primary/60 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
              </div>
            </div>
          )}
        </div>
      </ScrollArea>

      <div className="p-4 border-t border-border/50 bg-card/80">
        <form 
          onSubmit={handleSend} 
          className="max-w-3xl mx-auto relative flex items-center"
        >
          <Input
            type="text"
            placeholder="Введите запрос..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            disabled={chatMutation.isPending}
            className="h-14 pl-4 pr-16 bg-background border-input focus-visible:ring-primary font-sans"
            data-testid="input-chat"
          />
          <Button 
            type="submit" 
            size="icon"
            disabled={!message.trim() || chatMutation.isPending}
            className="absolute right-2 top-2 bottom-2 h-10 w-10 shrink-0"
            data-testid="button-send-chat"
          >
            {chatMutation.isPending ? (
              <Loader2 className="w-5 h-5 animate-spin" />
            ) : (
              <Send className="w-5 h-5" />
            )}
          </Button>
        </form>
      </div>
    </div>
  );
}
