import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { BookOpen, CheckCircle, CreditCard, Lock, LogOut, ShoppingCart, ExternalLink } from "lucide-react";
import { useLocation } from "wouter";
import { trpc } from "@/lib/trpc";

export default function Dashboard() {
  const { user, loading } = useAuth();
  const [, setLocation] = useLocation();
  const { data: checkoutData } = trpc.checkout.getCheckoutUrl.useQuery();
  const logoutMutation = trpc.auth.logout.useMutation({
    onSuccess: () => {
      setLocation("/");
    }
  });

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
      </div>
    );
  }

  if (!user) {
    setLocation("/");
    return null;
  }

  const hasPaid = user.paid && user.accessEnabled;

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
              <span className="text-sm text-muted-foreground">
                Olá, <span className="font-semibold text-foreground">{user.name || user.email}</span>
              </span>
              {user.role === "admin" && (
                <Button variant="outline" size="sm" onClick={() => setLocation("/admin")}>
                  Painel Admin
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                onClick={() => logoutMutation.mutate()}
                disabled={logoutMutation.isPending}
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sair
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="container py-8">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* Welcome Section */}
          <div>
            <h1 className="text-3xl font-bold text-foreground mb-2">
              Bem-vindo ao seu Dashboard
            </h1>
            <p className="text-muted-foreground">
              Gerencie seu acesso ao ebook e acompanhe seu progresso
            </p>
          </div>

          {/* Status Cards */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <CreditCard className="w-5 h-5 text-primary" />
                  Status do Pagamento
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hasPaid ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">Pagamento Confirmado</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-amber-600">
                    <Lock className="w-5 h-5" />
                    <span className="font-semibold">Aguardando Pagamento</span>
                  </div>
                )}
                {user.paidAt && (
                  <p className="text-sm text-muted-foreground mt-2">
                    Pago em: {new Date(user.paidAt).toLocaleDateString('pt-BR')}
                  </p>
                )}
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-primary" />
                  Acesso ao Ebook
                </CardTitle>
              </CardHeader>
              <CardContent>
                {hasPaid ? (
                  <div className="flex items-center gap-2 text-green-600">
                    <CheckCircle className="w-5 h-5" />
                    <span className="font-semibold">Acesso Liberado</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Lock className="w-5 h-5" />
                    <span className="font-semibold">Acesso Bloqueado</span>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Ebook Information */}
          <Card className="border-border">
            <CardHeader>
              <CardTitle>Sobre o Ebook</CardTitle>
              <CardDescription>
                Descubra o conteúdo exclusivo que preparamos para você
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="aspect-video bg-gradient-hero rounded-lg flex items-center justify-center">
                <BookOpen className="w-24 h-24 text-white/80" />
              </div>
              <div className="space-y-2">
                <h3 className="text-xl font-semibold text-foreground">
                  Transforme Seu Conhecimento em Sucesso
                </h3>
                <p className="text-muted-foreground">
                  Este ebook completo contém estratégias comprovadas, estudos de caso reais e técnicas práticas que você pode aplicar imediatamente. Desenvolvido por especialistas com anos de experiência, cada capítulo foi cuidadosamente estruturado para maximizar seu aprendizado e resultados.
                </p>
                <ul className="space-y-2 mt-4">
                  {[
                    "Mais de 200 páginas de conteúdo exclusivo",
                    "Estudos de caso reais e aplicáveis",
                    "Exercícios práticos em cada capítulo",
                    "Templates e recursos bônus",
                    "Atualizações gratuitas vitalícias"
                  ].map((item, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <CheckCircle className="w-5 h-5 text-primary mt-0.5 flex-shrink-0" />
                      <span className="text-muted-foreground">{item}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Action Section */}
          {!hasPaid ? (
            <Card className="border-primary bg-gradient-card">
              <CardContent className="p-8 text-center space-y-4">
                <ShoppingCart className="w-16 h-16 text-primary mx-auto" />
                <h3 className="text-2xl font-bold text-foreground">
                  Adquira Seu Acesso Agora
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Tenha acesso vitalício ao ebook completo com todas as atualizações futuras incluídas. Investimento único de apenas R$ 97,00.
                </p>
                {user.paid && user.accessEnabled ? (
                  <Button size="lg" className="text-lg px-8" onClick={() => setLocation("/ebook-reader")}>
                    <BookOpen className="w-5 h-5 mr-2" />
                    Acessar Ebook
                  </Button>
                ) : (
                  <Button size="lg" className="text-lg px-8" asChild>
                    <a href={checkoutData?.url || "#"} target="_blank" rel="noopener noreferrer">
                    <CreditCard className="w-5 h-5 mr-2" />
                    Comprar Agora - R$ 97,00
                    <ExternalLink className="w-4 h-4 ml-2" />
                    </a>
                  </Button>
                )}
                <p className="text-xs text-muted-foreground">
                  Pagamento seguro via InfinitePay • Acesso imediato após confirmação
                </p>
              </CardContent>
            </Card>
          ) : (
            <Card className="border-primary bg-gradient-card">
              <CardContent className="p-8 text-center space-y-4">
                <CheckCircle className="w-16 h-16 text-green-600 mx-auto" />
                <h3 className="text-2xl font-bold text-foreground">
                  Parabéns! Seu Acesso Está Liberado
                </h3>
                <p className="text-muted-foreground max-w-md mx-auto">
                  Você agora tem acesso completo ao ebook. Clique no botão abaixo para começar sua jornada de aprendizado.
                </p>
                <Button size="lg" className="text-lg px-8" onClick={() => setLocation("/ebook")}>
                  <BookOpen className="w-5 h-5 mr-2" />
                  Acessar Ebook
                </Button>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}
