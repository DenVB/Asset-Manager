import { useState } from 'react';
import { Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface UrlFormProps {
  onSubmit: (url: string) => void;
  isLoading: boolean;
}

export function UrlForm({ onSubmit, isLoading }: UrlFormProps) {
  const [url, setUrl] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (url.trim() && !isLoading) {
      onSubmit(url.trim());
    }
  };

  return (
    <div className="w-full max-w-3xl mx-auto flex flex-col gap-6">
      <div className="text-center space-y-4 mb-8">
        <div className="inline-flex items-center justify-center p-2 bg-primary/10 rounded-full mb-4">
          <Search className="w-6 h-6 text-primary" />
        </div>
        <h1 className="text-4xl md:text-5xl font-bold tracking-tight text-foreground">
          AI Аудитор <span className="text-primary">Сайта</span>
        </h1>
        <p className="text-muted-foreground text-lg max-w-xl mx-auto">
          Глубокий анализ бизнес-модели, аудитории и выявление зон роста.
          Введите URL компании для запуска протокола сканирования.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="relative flex items-center w-full shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-r from-primary/20 to-transparent blur-xl -z-10 rounded-full opacity-50"></div>
        <Input
          type="text"
          placeholder="https://example.com"
          value={url}
          onChange={(e) => setUrl(e.target.value)}
          disabled={isLoading}
          className="h-16 pl-6 pr-40 text-lg bg-card/80 backdrop-blur-sm border-border/50 rounded-full focus-visible:ring-primary font-mono shadow-inner"
          data-testid="input-url"
        />
        <Button 
          type="submit" 
          disabled={!url.trim() || isLoading}
          className="absolute right-2 top-2 bottom-2 rounded-full px-8 font-bold tracking-wide transition-all"
          data-testid="button-analyze"
        >
          {isLoading ? (
            <>
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              АНАЛИЗ...
            </>
          ) : (
            'СКАНИРОВАТЬ'
          )}
        </Button>
      </form>
    </div>
  );
}
