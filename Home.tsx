import { useAuth } from "@/_core/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

import { ResponsiveImage } from "@/components/ResponsiveImage";
import { getLoginUrl } from "@/const";
import { BookOpen, CheckCircle, Download, Lock, Shield, Star, Zap } from "lucide-react";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function Home() {
  const { user, loading, isAuthenticated } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (isAuthenticated && user) {
      setLocation("/dashboard");
    }
  }, [isAuthenticated, user, setLocation]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary"></div>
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
              <Button variant="ghost" asChild>
                <a href="#benefits">Benefícios</a>
              </Button>
              <Button variant="ghost" asChild>
                <a href="#testimonials">Depoimentos</a>
              </Button>
              <Button asChild>
                <a href={getLoginUrl()}>Entrar</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Hero Section com Background */}
      <div className="relative w-full h-96 bg-gradient-to-r from-primary/10 to-secondary/10 overflow-hidden">
        <ResponsiveImage
          src="/logo-geracao-carburada.png"
          alt="Geração Carburada"
          containerClassName="absolute inset-0 opacity-20"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background" />
      </div>

      {/* Hero Section */}
      <div className="relative -mt-32 py-20 px-4 text-center">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* Logo */}
          <div className="flex justify-center mb-8">
            <ResponsiveImage
              src="/logo-geracao-carburada.png"
              alt="Geração Carburada"
              containerClassName="w-32 h-32"
              aspectRatio="square"
              placeholder="/logo-geracao-carburada.png"
            />
          </div>

          <h1 className="text-5xl font-bold text-foreground">
            Domine a Carburação Weber 40
          </h1>
          <p className="text-xl text-muted-foreground">
            Guia completo e prático para otimizar seu Opala 4 e 6 cilindros. Aprenda tudo sobre regulagem, manutenção e performance.
          </p>
          <div className="flex gap-4 justify-center">
            <Button size="lg" asChild>
              <a href={getLoginUrl()}>Começar Agora</a>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <a href="#benefits">Saiba Mais</a>
            </Button>
          </div>
        </div>
      </div>

      {/* Seção de Imagem Intermediária */}
      <div className="py-12 px-4">
        <div className="max-w-4xl mx-auto">
          <ResponsiveImage
            src="/logo-geracao-carburada.png"
            alt="Guia Weber 40"
            containerClassName="rounded-lg shadow-lg overflow-hidden"
            aspectRatio="video"
            lazy
          />
        </div>
      </div>

      {/* Seção de Benefícios */}
      <div id="benefits" className="py-20 px-4 bg-secondary/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">Benefícios do Ebook</h2>
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                icon: Zap,
                title: "Regulagem Otimizada",
                description: "Aprenda a regular sua Weber 40 para máxima performance",
              },
              {
                icon: Shield,
                title: "Manutenção Preventiva",
                description: "Guia completo de manutenção e cuidados com o carburador",
              },
              {
                icon: Star,
                title: "Dicas Profissionais",
                description: "Segredos de mecânicos experientes em um único lugar",
              },
              {
                icon: CheckCircle,
                title: "Diagnóstico de Problemas",
                description: "Identifique e resolva problemas comuns facilmente",
              },
              {
                icon: Download,
                title: "Acesso Vitalício",
                description: "Acesso permanente com todas as atualizações futuras",
              },
              {
                icon: Lock,
                title: "Conteúdo Exclusivo",
                description: "Informações detalhadas e esquemas técnicos profissionais",
              },
            ].map((benefit, i) => (
              <Card key={i} className="border-border">
                <CardContent className="pt-6">
                  <benefit.icon className="w-12 h-12 text-primary mb-4" />
                  <h3 className="font-semibold text-lg mb-2">{benefit.title}</h3>
                  <p className="text-muted-foreground">{benefit.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Seção de Apresentação do Ebook */}
      <div className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="grid md:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="text-3xl font-bold mb-6">Sobre o Ebook</h2>
              <p className="text-muted-foreground mb-4">
                Este é um guia técnico completo sobre o carburador Weber 40, especialmente desenvolvido para proprietários de Opala 4 e 6 cilindros.
              </p>
              <p className="text-muted-foreground mb-6">
                Contém informações detalhadas sobre regulagem, manutenção, diagnóstico de problemas e otimização de performance.
              </p>
              <ul className="space-y-3">
                {["100+ páginas de conteúdo", "Esquemas técnicos detalhados", "Passo a passo prático", "Dicas profissionais"].map((item, i) => (
                  <li key={i} className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-primary" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
            <ResponsiveImage
              src="/logo-geracao-carburada.png"
              alt="Ebook Preview"
              containerClassName="rounded-lg shadow-lg overflow-hidden"
              aspectRatio="portrait"
              lazy
            />
          </div>
        </div>
      </div>

      {/* Seção de Depoimentos */}
      <div id="testimonials" className="py-20 px-4 bg-secondary/50">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-center mb-12">O que Dizem Nossos Clientes</h2>

          {/* Imagem antes de depoimentos */}
          <div className="mb-12">
            <ResponsiveImage
              src="/logo-geracao-carburada.png"
              alt="Depoimentos"
              containerClassName="rounded-lg shadow-md overflow-hidden max-w-2xl mx-auto"
              aspectRatio="landscape"
              lazy
            />
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[1, 2, 3].map((i) => (
              <Card key={i}>
                <CardContent className="pt-6">
                  <div className="flex items-center gap-4 mb-4">
                    <ResponsiveImage
                      src="/logo-geracao-carburada.png"
                      alt={`Avatar Cliente ${i}`}
                      containerClassName="w-12 h-12 rounded-full"
                      aspectRatio="square"
                    />
                    <div>
                      <p className="font-semibold">Cliente {i}</p>
                      <p className="text-sm text-muted-foreground">Usuário Verificado</p>
                    </div>
                  </div>
                  <p className="text-muted-foreground">
                    "Excelente guia! Consegui regular minha Weber 40 perfeitamente. Recomendo muito para quem quer aprender de verdade."
                  </p>
                  <div className="flex gap-1 mt-4">
                    {[...Array(5)].map((_, j) => (
                      <Star key={j} className="w-4 h-4 fill-primary text-primary" />
                    ))}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* CTA Section */}
      <div className="py-20 px-4 bg-gradient-to-r from-primary/10 to-secondary/10">
        <div className="max-w-3xl mx-auto text-center space-y-6">
          <h2 className="text-3xl font-bold">Pronto para Dominar a Weber 40?</h2>
          <p className="text-lg text-muted-foreground">
            Adquira o ebook agora e tenha acesso vitalício a todo o conteúdo com atualizações futuras incluídas.
          </p>
          <Button size="lg" asChild>
            <a href={getLoginUrl()}>Comprar Agora - R$ 97,00</a>
          </Button>
        </div>
      </div>

      {/* Footer */}
      <footer className="border-t border-border py-8 px-4">
        <div className="max-w-6xl mx-auto text-center text-muted-foreground">
          <p>&copy; 2026 EbookPro. Todos os direitos reservados.</p>
        </div>
      </footer>
    </div>
  );
}
