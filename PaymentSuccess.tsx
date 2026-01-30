import { useEffect, useState } from "react";
import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, BookOpen, Mail, Clock, ArrowRight, Home } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function PaymentSuccess() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const [hasEbook, setHasEbook] = useState(false);
  const [checkingAccess, setCheckingAccess] = useState(true);

  // Verificar se o usuário tem acesso ao ebook
  const { data: ebookData, isLoading: ebookLoading, isError } = trpc.ebook.getActive.useQuery(
    undefined,
    {
      enabled: !!user?.paid,
    }
  );

  useEffect(() => {
    if (ebookData) {
      setHasEbook(true);
    } else if (isError) {
      setHasEbook(false);
    }
  }, [ebookData, isError]);

  useEffect(() => {
    if (!loading && !ebookLoading) {
      setCheckingAccess(false);
    }
  }, [loading, ebookLoading]);

  if (loading || checkingAccess) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Verificando seu acesso...</p>
        </div>
      </div>
    );
  }

  // Se não estiver autenticado, redirecionar para home
  if (!user) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background to-secondary/20">
        <Card className="w-full max-w-md border-border">
          <CardContent className="pt-6">
            <div className="text-center space-y-4">
              <p className="text-muted-foreground">Você precisa estar autenticado</p>
              <Button onClick={() => setLocation("/")} className="w-full">
                Voltar para Home
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-background via-background to-secondary/20 py-12 px-4">
      <div className="max-w-2xl mx-auto">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <BookOpen className="h-8 w-8 text-primary" />
              <span className="text-xl font-bold text-foreground">EbookPro</span>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setLocation("/")}
              className="gap-2"
            >
              <Home className="w-4 h-4" />
              Home
            </Button>
          </div>
        </div>

        {/* Success Card */}
        <Card className="border-border shadow-lg">
          <CardHeader className="text-center pb-8">
            <div className="flex justify-center mb-4">
              <div className="relative">
                <div className="absolute inset-0 bg-green-500/20 rounded-full blur-xl"></div>
                <CheckCircle className="w-16 h-16 text-green-600 relative" />
              </div>
            </div>
            <CardTitle className="text-3xl">Pagamento Confirmado! 🎉</CardTitle>
            <CardDescription className="text-base mt-2">
              Seu pagamento foi processado com sucesso. Bem-vindo ao EbookPro!
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-6">
            {/* Confirmation Details */}
            <div className="bg-secondary/50 rounded-lg p-6 space-y-4">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-600" />
                Detalhes da Confirmação
              </h3>

              <div className="space-y-3">
                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Nome</span>
                  <span className="font-medium text-foreground text-right">
                    {user.name || user.email}
                  </span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Email</span>
                  <span className="font-medium text-foreground text-right">{user.email}</span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Valor Pago</span>
                  <span className="font-medium text-foreground text-right">R$ 97,00</span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Status</span>
                  <span className="font-medium text-green-600">Aprovado</span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Data</span>
                  <span className="font-medium text-foreground text-right">
                    {new Date().toLocaleDateString("pt-BR", {
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            </div>

            {/* What's Next */}
            <div className="bg-blue-50 dark:bg-blue-950/30 rounded-lg p-6 space-y-4 border border-blue-200 dark:border-blue-800">
              <h3 className="font-semibold text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5 text-blue-600" />
                Próximos Passos
              </h3>

              <ul className="space-y-3 text-sm">
                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    1
                  </span>
                  <span className="text-muted-foreground">
                    Você já tem acesso imediato ao ebook completo
                  </span>
                </li>

                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    2
                  </span>
                  <span className="text-muted-foreground">
                    Um email de confirmação foi enviado para {user.email}
                  </span>
                </li>

                <li className="flex gap-3">
                  <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
                    3
                  </span>
                  <span className="text-muted-foreground">
                    Você receberá notificações sobre atualizações futuras do ebook
                  </span>
                </li>
              </ul>
            </div>

            {/* Email Notification */}
            <div className="bg-amber-50 dark:bg-amber-950/30 rounded-lg p-4 flex gap-3 border border-amber-200 dark:border-amber-800">
              <Mail className="w-5 h-5 text-amber-600 flex-shrink-0 mt-0.5" />
              <div className="text-sm">
                <p className="font-medium text-foreground">Email de Confirmação</p>
                <p className="text-muted-foreground">
                  Verifique sua caixa de entrada (ou spam) para o recibo e instruções de acesso
                </p>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col gap-3 pt-4">
              {hasEbook ? (
                <Button
                  size="lg"
                  className="w-full text-base gap-2"
                  onClick={() => setLocation("/ebook")}
                >
                  <BookOpen className="w-5 h-5" />
                  Acessar Ebook Agora
                  <ArrowRight className="w-4 h-4" />
                </Button>
              ) : (
              <Button
                size="lg"
                className="w-full text-base gap-2"
                disabled
              >
                <Clock className="w-5 h-5" />
                Carregando Ebook...
              </Button>
              )}

              <Button
                size="lg"
                variant="outline"
                className="w-full text-base"
                onClick={() => setLocation("/dashboard")}
              >
                Ir para Dashboard
              </Button>
            </div>

            {/* Additional Info */}
            <div className="text-center text-sm text-muted-foreground space-y-2 pt-4 border-t border-border">
              <p>
                Você agora tem acesso vitalício ao ebook com todas as atualizações futuras incluídas.
              </p>
              <p>
                Dúvidas? Entre em contato conosco através do email ou acesse o painel de suporte.
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="text-center mt-8 text-sm text-muted-foreground">
          <p>
            Obrigado por adquirir nosso ebook! Esperamos que você aproveite ao máximo o conteúdo.
          </p>
        </div>
      </div>
    </div>
  );
}
