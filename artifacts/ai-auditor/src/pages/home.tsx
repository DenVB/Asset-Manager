import { useState, useEffect } from 'react';
import { useGetConfig, useAnalyzeWebsite, getGetConfigQueryKey, AnalysisResult } from '@workspace/api-client-react';
import { useToast } from '@/hooks/use-toast';
import { ApiKeyModal } from '@/components/ApiKeyModal';
import { UrlForm } from '@/components/UrlForm';
import { AnalysisResults } from '@/components/AnalysisResults';
import { ChatSection } from '@/components/ChatSection';
import { LoadingSkeleton } from '@/components/LoadingSkeleton';
import { AlertCircle } from 'lucide-react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';

const SESSION_KEY = 'ai_auditor_result';

function loadSavedResult(): AnalysisResult | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    return raw ? (JSON.parse(raw) as AnalysisResult) : null;
  } catch {
    return null;
  }
}

function saveResult(result: AnalysisResult | null) {
  try {
    if (result) sessionStorage.setItem(SESSION_KEY, JSON.stringify(result));
    else sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export default function Home() {
  const { toast } = useToast();
  const { data: config, isLoading: isConfigLoading, error: configError } = useGetConfig({ query: { queryKey: getGetConfigQueryKey() } });
  const [apiKey, setApiKey] = useState<string | null>(null);
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(loadSavedResult);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const analyzeMutation = useAnalyzeWebsite();

  const handleApiKeySave = (key: string) => {
    setApiKey(key);
    toast({
      title: 'Ключ сохранен',
      description: 'API ключ успешно установлен для текущей сессии.',
    });
  };

  const handleAnalyze = (url: string) => {
    setErrorMsg(null);
    setAnalysisResult(null);
    saveResult(null);

    analyzeMutation.mutate(
      { data: { url, apiKey } },
      {
        onSuccess: (data) => {
          setAnalysisResult(data);
          saveResult(data);
          toast({
            title: 'Анализ завершен',
            description: 'Отчет успешно сформирован.',
          });
        },
        onError: (err: any) => {
          const msg = err?.response?.data?.error || err.message || 'Произошла непредвиденная ошибка';
          setErrorMsg(`Ошибка анализа: ${msg}`);
          toast({
            title: 'Ошибка',
            description: msg,
            variant: 'destructive',
          });
        }
      }
    );
  };

  const showApiKeyModal = !isConfigLoading && config && !config.hasApiKey && !apiKey;

  return (
    <div className="min-h-screen bg-background relative overflow-hidden text-foreground selection:bg-primary/30">
      {/* Background Grid Pattern */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] pointer-events-none -z-10" />
      
      {/* Accent Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-4xl h-[400px] bg-primary/10 blur-[120px] rounded-full pointer-events-none -z-10 opacity-50" />

      <main className="container mx-auto px-4 py-12 md:py-24 max-w-7xl">
        <ApiKeyModal 
          open={!!showApiKeyModal} 
          onSave={handleApiKeySave} 
        />

        <div className="mb-16">
          <UrlForm 
            onSubmit={handleAnalyze} 
            isLoading={analyzeMutation.isPending} 
          />
        </div>

        {errorMsg && (
          <Alert variant="destructive" className="max-w-3xl mx-auto mb-12 bg-destructive/10 border-destructive/20 text-destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Сбой операции</AlertTitle>
            <AlertDescription>{errorMsg}</AlertDescription>
          </Alert>
        )}

        {analyzeMutation.isPending && (
          <div className="mt-12">
            <LoadingSkeleton />
          </div>
        )}

        {analysisResult && !analyzeMutation.isPending && (
          <div className="animate-in fade-in slide-in-from-bottom-10 duration-700">
            <AnalysisResults data={analysisResult} />
            <ChatSection sessionId={analysisResult.sessionId} apiKey={apiKey} />
          </div>
        )}

      </main>
    </div>
  );
}
