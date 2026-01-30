import { useState, useEffect } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { toast } from "sonner";
import { DollarSign, Eye, Save } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function AdminPricingPanel() {
  const [price, setPrice] = useState("");
  const [checkoutUrl, setCheckoutUrl] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  const { data: pricing, isLoading: loadingPricing, refetch: refetchPricing } = trpc.admin.pricing.get.useQuery();

  const updatePricingMutation = trpc.admin.pricing.update.useMutation({
    onSuccess: () => {
      toast.success("Preço e checkout URL atualizados com sucesso!");
      refetchPricing();
      setIsSaving(false);
    },
    onError: (error: any) => {
      toast.error(`Erro ao atualizar: ${error.message}`);
      setIsSaving(false);
    }
  });

  // Load current pricing when data arrives
  useEffect(() => {
    if (pricing) {
      setPrice(pricing.price.toString());
      setCheckoutUrl(pricing.checkoutUrl);
    }
  }, [pricing]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!price.trim()) {
      toast.error("Digite um preço válido");
      return;
    }

    if (!checkoutUrl.trim()) {
      toast.error("Digite uma URL de checkout válida");
      return;
    }

    // Validate price format
    if (!/^\d+(\.\d{2})?$/.test(price)) {
      toast.error("Preço deve estar no formato: 97.00");
      return;
    }

    // Validate URL
    try {
      new URL(checkoutUrl);
    } catch {
      toast.error("URL de checkout inválida");
      return;
    }

    setIsSaving(true);
    await updatePricingMutation.mutateAsync({
      price,
      checkoutUrl
    });
  };

  if (loadingPricing) {
    return (
      <div className="flex justify-center py-12">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <Tabs defaultValue="settings" className="w-full">
        <TabsList className="grid w-full grid-cols-2">
          <TabsTrigger value="settings">Configurações</TabsTrigger>
          <TabsTrigger value="preview">Preview</TabsTrigger>
        </TabsList>

        {/* Settings Tab */}
        <TabsContent value="settings" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <DollarSign className="h-5 w-5" />
                Preço do Ebook
              </CardTitle>
              <CardDescription>Configure o preço e o link de checkout da InfinitePay</CardDescription>
            </CardHeader>
            <CardContent>
              <form onSubmit={handleSave} className="space-y-6">
                {/* Price Field */}
                <div className="space-y-2">
                  <Label htmlFor="price">Preço (BRL)</Label>
                  <div className="flex gap-2">
                    <span className="flex items-center px-3 bg-muted border border-input rounded-md text-muted-foreground">
                      R$
                    </span>
                    <Input
                      id="price"
                      type="text"
                      placeholder="97.00"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      className="flex-1"
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    Formato: 97.00 (use ponto como separador decimal)
                  </p>
                </div>

                {/* Checkout URL Field */}
                <div className="space-y-2">
                  <Label htmlFor="checkoutUrl">URL de Checkout (InfinitePay)</Label>
                  <Input
                    id="checkoutUrl"
                    type="url"
                    placeholder="https://checkout.infinitepay.io/..."
                    value={checkoutUrl}
                    onChange={(e) => setCheckoutUrl(e.target.value)}
                  />
                  <p className="text-xs text-muted-foreground">
                    Cole a URL completa do seu checkout da InfinitePay
                  </p>
                </div>

                {/* Current Values Display */}
                {pricing && (
                  <div className="bg-muted p-4 rounded-lg space-y-2">
                    <p className="text-sm font-medium">Valores Atuais:</p>
                    <p className="text-sm text-muted-foreground">
                      Preço: <span className="font-mono text-foreground">R$ {pricing.price.toString()}</span>
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Status: <span className={`font-mono ${pricing.salesEnabled ? "text-green-600" : "text-red-600"}`}>
                        {pricing.salesEnabled ? "Vendas Ativas" : "Vendas Desativadas"}
                      </span>
                    </p>
                  </div>
                )}

                {/* Save Button */}
                <Button
                  type="submit"
                  disabled={isSaving || updatePricingMutation.isPending}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  {isSaving || updatePricingMutation.isPending ? "Salvando..." : "Salvar Alterações"}
                </Button>
              </form>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Preview Tab */}
        <TabsContent value="preview" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5" />
                Preview do Botão de Compra
              </CardTitle>
              <CardDescription>Veja como o botão aparecerá para os usuários</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Desktop Preview */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Desktop</p>
                <div className="border border-border rounded-lg p-8 bg-background/50 flex justify-center">
                  <div className="w-full max-w-md space-y-4">
                    <div className="text-center space-y-2">
                      <h3 className="text-2xl font-bold">Geração Carburada</h3>
                      <p className="text-muted-foreground">Guia Completo de Carburação Weber 40</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-6 space-y-4">
                      <div className="space-y-2">
                        <p className="text-sm text-muted-foreground">Preço:</p>
                        <p className="text-4xl font-bold text-primary">
                          R$ {price || "0.00"}
                        </p>
                      </div>
                      <Button
                        size="lg"
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700"
                        disabled={!checkoutUrl}
                      >
                        Comprar Agora
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        Acesso imediato após o pagamento
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Mobile Preview */}
              <div className="space-y-2">
                <p className="text-sm font-medium">Mobile</p>
                <div className="border border-border rounded-lg p-4 bg-background/50 flex justify-center">
                  <div className="w-full max-w-xs space-y-4">
                    <div className="text-center space-y-2">
                      <h3 className="text-xl font-bold">Geração Carburada</h3>
                      <p className="text-sm text-muted-foreground">Guia Completo de Carburação Weber 40</p>
                    </div>
                    <div className="bg-card border border-border rounded-lg p-4 space-y-3">
                      <div className="space-y-1">
                        <p className="text-xs text-muted-foreground">Preço:</p>
                        <p className="text-3xl font-bold text-primary">
                          R$ {price || "0.00"}
                        </p>
                      </div>
                      <Button
                        size="lg"
                        className="w-full bg-gradient-to-r from-orange-500 to-orange-600 hover:from-orange-600 hover:to-orange-700 text-sm"
                        disabled={!checkoutUrl}
                      >
                        Comprar Agora
                      </Button>
                      <p className="text-xs text-center text-muted-foreground">
                        Acesso imediato após o pagamento
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Info Box */}
              <div className="bg-blue-50 dark:bg-blue-950 border border-blue-200 dark:border-blue-800 rounded-lg p-4 space-y-2">
                <p className="text-sm font-medium text-blue-900 dark:text-blue-100">
                  💡 Dica: O preço é atualizado em tempo real quando você salva as alterações
                </p>
                <p className="text-xs text-blue-800 dark:text-blue-200">
                  Todos os usuários verão o novo preço imediatamente na landing page e no dashboard
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
