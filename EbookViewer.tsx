import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { trpc } from "@/lib/trpc";
import { AlertCircle, ArrowLeft, BookOpen, Lock } from "lucide-react";
import { useLocation } from "wouter";

export default function EbookViewer() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: ebook, isLoading, error } = trpc.ebook.getActive.useQuery();

  if (authLoading || isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto"></div>
          <p className="text-muted-foreground">Carregando ebook...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  // Verificar se o usuário tem acesso
  if (error || !user.paid || !user.accessEnabled) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold text-foreground">EbookPro</span>
              </div>
              <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Dashboard
              </Button>
            </div>
          </div>
        </header>

        <main className="container py-12">
          <div className="max-w-2xl mx-auto">
            <Card className="border-destructive">
              <CardContent className="p-8 text-center space-y-4">
                <Lock className="w-16 h-16 text-destructive mx-auto" />
                <h2 className="text-2xl font-bold text-foreground">Acesso Negado</h2>
                <p className="text-muted-foreground">
                  Você precisa adquirir o ebook para ter acesso ao conteúdo completo.
                </p>
                <Button onClick={() => setLocation("/dashboard")}>
                  Voltar ao Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  if (!ebook) {
    return (
      <div className="min-h-screen bg-background">
        <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
          <div className="container">
            <div className="flex h-16 items-center justify-between">
              <div className="flex items-center gap-2">
                <BookOpen className="h-8 w-8 text-primary" />
                <span className="text-xl font-bold text-foreground">EbookPro</span>
              </div>
              <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Dashboard
              </Button>
            </div>
          </div>
        </header>

        <main className="container py-12">
          <div className="max-w-2xl mx-auto">
            <Card className="border-border">
              <CardContent className="p-8 text-center space-y-4">
                <AlertCircle className="w-16 h-16 text-amber-600 mx-auto" />
                <h2 className="text-2xl font-bold text-foreground">Ebook Não Disponível</h2>
                <p className="text-muted-foreground">
                  O ebook ainda não foi disponibilizado. Por favor, tente novamente mais tarde.
                </p>
                <Button onClick={() => setLocation("/dashboard")}>
                  Voltar ao Dashboard
                </Button>
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container">
          <div className="flex h-16 items-center justify-between">
            <div className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-foreground">EbookPro</span>
            </div>
            <div className="flex items-center gap-4">
              <span className="text-sm text-muted-foreground hidden md:block">
                {ebook.title}
              </span>
              <Button variant="ghost" onClick={() => setLocation("/dashboard")}>
                <ArrowLeft className="w-4 h-4 mr-2" />
                Voltar ao Dashboard
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Ebook Content */}
      <main className="container py-8">
        <div className="max-w-5xl mx-auto">
          <Card className="border-border">
            <CardContent className="p-0">
              <div className="bg-muted/30 p-4 border-b border-border">
                <h1 className="text-2xl font-bold text-foreground">{ebook.title}</h1>
                {ebook.description && (
                  <p className="text-muted-foreground mt-1">{ebook.description}</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  Versão: {ebook.version} • Atualizado em: {new Date(ebook.updatedAt).toLocaleDateString('pt-BR')}
                </p>
              </div>
              
              {/* Iframe para exibir o HTML do ebook */}
              <div className="relative" style={{ height: 'calc(100vh - 250px)', minHeight: '600px' }}>
                <iframe
                  src={ebook.fileUrl}
                  className="w-full h-full border-0"
                  title={ebook.title}
                  sandbox="allow-same-origin allow-scripts"
                  style={{ backgroundColor: 'white' }}
                />
              </div>

              {/* Watermark de proteção */}
              <div className="bg-muted/30 p-3 border-t border-border text-center">
                <p className="text-xs text-muted-foreground">
                  © 2024 EbookPro • Conteúdo protegido • Acesso exclusivo para: {user.email}
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  );
}
