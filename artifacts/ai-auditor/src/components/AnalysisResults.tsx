import { AnalysisResult, AgentRecommendation } from '@workspace/api-client-react';
import { Target, Lightbulb, Zap, Briefcase, ChevronRight, Star } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface AnalysisResultsProps {
  data: AnalysisResult;
}

export function AnalysisResults({ data }: AnalysisResultsProps) {
  return (
    <div className="w-full max-w-5xl mx-auto space-y-12 animate-in fade-in slide-in-from-bottom-8 duration-700">
      
      {/* Overview Section */}
      <section className="space-y-6">
        <div className="flex items-center justify-between border-b border-border pb-4">
          <div>
            <h2 className="text-3xl font-bold font-mono tracking-tight text-foreground">{data.company}</h2>
            <p className="text-muted-foreground mt-1 font-mono text-sm">ДОСЬЕ КОМПАНИИ // РЕЗУЛЬТАТЫ СКАНИРОВАНИЯ</p>
          </div>
          <div className="px-3 py-1 bg-primary/10 border border-primary/20 text-primary text-xs font-mono font-bold tracking-widest uppercase rounded">
            ВЕРИФИЦИРОВАНО
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
            <CardHeader className="pb-3">
              <CardTitle className="text-lg flex items-center gap-2">
                <Briefcase className="w-5 h-5 text-primary" />
                Бизнес-модель
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-foreground/90 leading-relaxed">{data.business}</p>
              
              <div className="mt-6">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Ключевые услуги</h4>
                <ul className="space-y-2">
                  {data.services.map((service, i) => (
                    <li key={`service-${i}`} className="flex items-start gap-2 text-sm">
                      <ChevronRight className="w-4 h-4 text-primary shrink-0 mt-0.5" />
                      <span>{service}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          <div className="space-y-6">
            <Card className="bg-card/50 border-border/50 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2">
                  <Target className="w-5 h-5 text-accent" />
                  Целевая аудитория
                </CardTitle>
              </CardHeader>
              <CardContent>
                <p className="text-foreground/90 leading-relaxed">{data.audience}</p>
              </CardContent>
            </Card>

            <Card className="bg-destructive/5 border-destructive/20 backdrop-blur-sm">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg flex items-center gap-2 text-destructive">
                  <Lightbulb className="w-5 h-5" />
                  Выявленные проблемы
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {data.problems.map((problem, i) => (
                    <li key={`problem-${i}`} className="flex items-start gap-2 text-sm text-foreground/80">
                      <div className="w-1.5 h-1.5 rounded-full bg-destructive mt-1.5 shrink-0" />
                      <span>{problem}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* Automation & Agents Section */}
      <section className="space-y-6 pt-6">
        <div className="flex items-center gap-3 border-b border-border pb-4">
          <Zap className="w-6 h-6 text-primary" />
          <h3 className="text-2xl font-bold font-mono tracking-tight text-foreground">Внедрение ИИ-Агентов</h3>
        </div>

        {data.automation.length > 0 && (
          <div className="mb-8 p-4 bg-muted/30 border border-border/50 rounded-lg">
            <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-3">Зоны автоматизации</h4>
            <div className="flex flex-wrap gap-2">
              {data.automation.map((auto, i) => (
                <span key={`auto-${i}`} className="px-3 py-1 bg-background border border-border text-xs rounded-full text-foreground/80">
                  {auto}
                </span>
              ))}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {data.agents.map((agent, i) => (
            <AgentCard key={`agent-${i}`} agent={agent} index={i} />
          ))}
        </div>
      </section>
    </div>
  );
}

function AgentCard({ agent, index }: { agent: AgentRecommendation, index: number }) {
  return (
    <Card className="group relative overflow-hidden bg-card border-border/50 hover:border-primary/50 transition-all duration-300">
      <div className="absolute top-0 right-0 p-4 opacity-10 group-hover:opacity-100 transition-opacity">
        <span className="font-mono text-4xl font-black text-primary">0{index + 1}</span>
      </div>
      
      <CardHeader>
        <div className="flex justify-between items-start mb-2">
          <CardTitle className="text-xl font-bold text-primary group-hover:text-primary-foreground transition-colors">
            {agent.name}
          </CardTitle>
          <div className="flex items-center gap-1 bg-background px-2 py-1 rounded border border-border">
            <Star className="w-3 h-3 text-accent fill-accent" />
            <span className="text-xs font-mono font-bold">{agent.score}/10</span>
          </div>
        </div>
        <CardDescription className="text-foreground/70 text-sm">
          {agent.description}
        </CardDescription>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div>
          <h5 className="text-xs font-bold text-muted-foreground uppercase tracking-widest mb-1">Реализация</h5>
          <p className="text-sm text-foreground/80">{agent.implementation}</p>
        </div>
        <div className="p-3 bg-primary/5 border border-primary/10 rounded-md">
          <h5 className="text-xs font-bold text-primary uppercase tracking-widest mb-1">Выгода</h5>
          <p className="text-sm font-medium">{agent.benefit}</p>
        </div>
      </CardContent>
      
      {/* Decorative line */}
      <div className="absolute bottom-0 left-0 w-full h-1 bg-gradient-to-r from-transparent via-primary/20 to-transparent transform scale-x-0 group-hover:scale-x-100 transition-transform duration-500" />
    </Card>
  );
}
