import { Card, CardContent, CardHeader } from '@/components/ui/card';

export function LoadingSkeleton() {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 animate-in fade-in duration-500">
      <div className="flex flex-col items-center justify-center space-y-4 mb-12">
        <div className="w-16 h-16 relative">
          <div className="absolute inset-0 border-4 border-primary/20 rounded-full"></div>
          <div className="absolute inset-0 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
        </div>
        <div className="flex items-center gap-2 text-primary font-mono tracking-widest text-sm font-bold">
          <span className="animate-pulse">ИЗВЛЕЧЕНИЕ ДАННЫХ</span>
          <span className="flex gap-1">
            <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
            <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
            <span className="w-1 h-1 bg-primary rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
          </span>
        </div>
      </div>

      <section className="space-y-6 opacity-60">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <div className="h-8 w-64 bg-muted rounded animate-pulse mb-2"></div>
            <div className="h-4 w-48 bg-muted rounded animate-pulse"></div>
          </div>
          <div className="h-6 w-24 bg-muted rounded animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-3">
              <div className="h-6 w-32 bg-muted rounded animate-pulse"></div>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
              <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
              <div className="h-4 w-3/4 bg-muted rounded animate-pulse"></div>
              
              <div className="mt-6 space-y-2">
                <div className="h-3 w-32 bg-muted rounded animate-pulse mb-3"></div>
                <div className="h-4 w-5/6 bg-muted rounded animate-pulse"></div>
                <div className="h-4 w-4/6 bg-muted rounded animate-pulse"></div>
                <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-3">
                <div className="h-6 w-40 bg-muted rounded animate-pulse"></div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
                <div className="h-4 w-4/5 bg-muted rounded animate-pulse"></div>
              </CardContent>
            </Card>

            <Card className="bg-card/50 border-border/50">
              <CardHeader className="pb-3">
                <div className="h-6 w-48 bg-muted rounded animate-pulse"></div>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
                <div className="h-4 w-5/6 bg-muted rounded animate-pulse"></div>
                <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      <section className="space-y-6 pt-6 opacity-40">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <div className="h-8 w-8 bg-muted rounded-full animate-pulse"></div>
          <div className="h-8 w-64 bg-muted rounded animate-pulse"></div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[1, 2].map((i) => (
            <Card key={i} className="bg-card/50 border-border/50">
              <CardHeader>
                <div className="flex justify-between items-start mb-2">
                  <div className="h-6 w-48 bg-muted rounded animate-pulse"></div>
                  <div className="h-6 w-16 bg-muted rounded animate-pulse"></div>
                </div>
                <div className="h-4 w-full bg-muted rounded animate-pulse mt-2"></div>
                <div className="h-4 w-4/5 bg-muted rounded animate-pulse"></div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="h-3 w-24 bg-muted rounded animate-pulse"></div>
                  <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
                  <div className="h-4 w-3/4 bg-muted rounded animate-pulse"></div>
                </div>
                <div className="p-3 border border-border/50 rounded-md space-y-2">
                  <div className="h-3 w-20 bg-muted rounded animate-pulse"></div>
                  <div className="h-4 w-full bg-muted rounded animate-pulse"></div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
    </div>
  );
}
