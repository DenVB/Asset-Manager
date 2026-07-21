import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Key } from 'lucide-react';

interface ApiKeyModalProps {
  open: boolean;
  onSave: (key: string) => void;
}

export function ApiKeyModal({ open, onSave }: ApiKeyModalProps) {
  const [key, setKey] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (key.trim()) {
      onSave(key.trim());
    }
  };

  return (
    <Dialog open={open}>
      <DialogContent className="sm:max-w-md border-border bg-card shadow-2xl overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-primary/50 to-primary"></div>
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-xl font-bold font-mono text-foreground">
            <Key className="w-5 h-5 text-primary" />
            Инициализация системы
          </DialogTitle>
          <DialogDescription className="text-muted-foreground pt-2">
            Сервер не сконфигурирован. Пожалуйста, введите ваш OpenAI API ключ для начала сеанса.
            Ключ не сохраняется и существует только в текущей сессии.
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4 mt-4">
          <Input
            type="password"
            placeholder="sk-..."
            value={key}
            onChange={(e) => setKey(e.target.value)}
            className="font-mono bg-background border-input focus-visible:ring-primary h-12"
            autoFocus
            data-testid="input-apikey"
          />
          <Button 
            type="submit" 
            className="w-full h-12 font-bold font-mono tracking-wide" 
            disabled={!key.trim()}
            data-testid="button-save-apikey"
          >
            ПОДКЛЮЧИТЬСЯ
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
