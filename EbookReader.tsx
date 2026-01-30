import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { ArrowLeft, BookOpen, Lock, Loader2 } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function EbookReader() {
  const { user, loading: authLoading } = useAuth();
  const [, setLocation] = useLocation();
  const [ebookContent, setEbookContent] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Buscar URL do ebook
  const { data: ebookData, isLoading: ebookLoading, isError } = trpc.ebook.getActive.useQuery(
    undefined,
    {
      enabled: !!user?.paid,
    }
  );

  // Carregar conteúdo do ebook quando URL estiver disponível
  useEffect(() => {
    if (!ebookData?.fileUrl) return;

    const loadEbook = async () => {
      try {
        setLoading(true);
        setError(null);

        // Buscar conteúdo do ebook
        const response = await fetch(ebookData.fileUrl);
        if (!response.ok) {
          throw new Error(`Erro ao carregar ebook: ${response.statusText}`);
        }

        const html = await response.text();
        setEbookContent(html);
      } catch (err) {
        console.error("Erro ao carregar ebook:", err);
        setError(err instanceof Error ? err.message : "Erro ao carregar ebook");
      } finally {
        setLoading(false);
      }
    };

    loadEbook();
  }, [ebookData?.fileUrl]);

  // Se não estiver autenticado
  if (authLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Verificando autenticação...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
        <Card className="w-full max-w-md border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Acesso Restrito
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-muted-foreground">
              Você precisa estar autenticado para acessar o ebook.
            </p>
            <Button onClick={() => setLocation("/")} className="w-full">
              Voltar para Home
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Se não tiver pagado
  if (!user.paid || !user.accessEnabled) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
        <Card className="w-full max-w-md border-border">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              Acesso Não Autorizado
            </CardTitle>
            <CardDescription>
              Você precisa adquirir o ebook para ter acesso
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              Clique no botão abaixo para fazer a compra e obter acesso imediato ao conteúdo completo.
            </p>
            <div className="flex gap-2">
              <Button onClick={() => setLocation("/dashboard")} className="flex-1">
                Comprar Ebook
              </Button>
              <Button onClick={() => setLocation("/")} variant="outline" className="flex-1">
                Voltar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Carregando ebook
  if (ebookLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin text-primary mx-auto mb-4" />
          <p className="text-muted-foreground">Carregando ebook...</p>
        </div>
      </div>
    );
  }

  // Erro ao carregar ebook
  if (error || isError) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20 p-4">
        <Card className="w-full max-w-md border-border">
          <CardHeader>
            <CardTitle>Erro ao Carregar Ebook</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              {error || "Não foi possível carregar o ebook. Por favor, tente novamente."}
            </p>
            <div className="flex gap-2">
              <Button onClick={() => window.location.reload()} className="flex-1">
                Tentar Novamente
              </Button>
              <Button onClick={() => setLocation("/dashboard")} variant="outline" className="flex-1">
                Voltar
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Renderizar ebook
  return (
    <div className="min-h-screen bg-background">
      {/* Header com botão de voltar */}
      <div className="sticky top-0 z-50 bg-background border-b border-border shadow-sm">
        <div className="max-w-full mx-auto px-4 py-3 flex items-center justify-between">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setLocation("/dashboard")}
            className="gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            Voltar ao Dashboard
          </Button>
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <BookOpen className="w-4 h-4" />
            <span>Ebook Seguro - Acesso Autenticado</span>
          </div>
        </div>
      </div>

      {/* Conteúdo do Ebook - Renderizado sem modificações */}
      <div className="w-full">
        {ebookContent && (
          <iframe
            srcDoc={ebookContent}
            title="Ebook Reader"
            className="w-full min-h-screen border-none"
            sandbox="allow-same-origin allow-scripts allow-popups allow-forms"
            style={{
              display: "block",
              width: "100%",
              height: "100vh",
              border: "none",
            }}
          />
        )}
      </div>

      {/* Footer com informações de segurança */}
      <div className="bg-secondary/50 border-t border-border py-4 px-4 text-center text-xs text-muted-foreground">
        <p>
          © Conteúdo protegido. Acesso restrito a usuários autenticados. Download não permitido.
        </p>
      </div>
    </div>
  );
}
