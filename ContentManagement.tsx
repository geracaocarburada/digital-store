import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { Image as ImageIcon, Loader2, Save, Type } from "lucide-react";

export default function ContentManagement() {
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [aboutText, setAboutText] = useState("");
  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingBanner, setUploadingBanner] = useState(false);

  const { data: content, refetch } = trpc.contentManagement.list.useQuery();
  
  const upsertTextMutation = trpc.contentManagement.upsertText.useMutation({
    onSuccess: () => {
      toast.success("Conteúdo atualizado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao atualizar conteúdo: ${error.message}`);
    }
  });

  const uploadImageMutation = trpc.contentManagement.uploadImage.useMutation({
    onSuccess: () => {
      toast.success("Imagem enviada com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao enviar imagem: ${error.message}`);
    }
  });

  const handleImageUpload = async (key: string, file: File) => {
    if (!file.type.startsWith('image/')) {
      toast.error("Por favor, selecione um arquivo de imagem válido");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64 = reader.result as string;
      
      if (key === "logo") setUploadingLogo(true);
      if (key === "hero_banner") setUploadingBanner(true);

      try {
        await uploadImageMutation.mutateAsync({
          key,
          imageData: base64,
          mimeType: file.type
        });
      } finally {
        if (key === "logo") setUploadingLogo(false);
        if (key === "hero_banner") setUploadingBanner(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveText = async (key: string, value: string) => {
    if (!value.trim()) {
      toast.error("O conteúdo não pode estar vazio");
      return;
    }

    await upsertTextMutation.mutateAsync({ key, value });
  };

  return (
    <div className="space-y-6">
      {/* Hero Section Content */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="w-5 h-5" />
            Seção Hero (Topo da Página)
          </CardTitle>
          <CardDescription>
            Edite o título e subtítulo da seção principal
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="heroTitle">Título Principal</Label>
            <Input
              id="heroTitle"
              placeholder="Ex: Transforme Seu Conhecimento em Sucesso"
              value={heroTitle}
              onChange={(e) => setHeroTitle(e.target.value)}
            />
            <Button
              size="sm"
              onClick={() => handleSaveText("hero_title", heroTitle)}
              disabled={upsertTextMutation.isPending || !heroTitle.trim()}
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Título
            </Button>
          </div>

          <div className="space-y-2">
            <Label htmlFor="heroSubtitle">Subtítulo</Label>
            <Textarea
              id="heroSubtitle"
              placeholder="Ex: Descubra o ebook definitivo que vai revolucionar..."
              value={heroSubtitle}
              onChange={(e) => setHeroSubtitle(e.target.value)}
              rows={3}
            />
            <Button
              size="sm"
              onClick={() => handleSaveText("hero_subtitle", heroSubtitle)}
              disabled={upsertTextMutation.isPending || !heroSubtitle.trim()}
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Subtítulo
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* About Section Content */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Type className="w-5 h-5" />
            Seção Sobre o Ebook
          </CardTitle>
          <CardDescription>
            Edite o texto de apresentação do ebook
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="aboutText">Texto de Apresentação</Label>
            <Textarea
              id="aboutText"
              placeholder="Este ebook foi cuidadosamente elaborado..."
              value={aboutText}
              onChange={(e) => setAboutText(e.target.value)}
              rows={5}
            />
            <Button
              size="sm"
              onClick={() => handleSaveText("about_text", aboutText)}
              disabled={upsertTextMutation.isPending || !aboutText.trim()}
            >
              <Save className="w-4 h-4 mr-2" />
              Salvar Texto
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Images Upload */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ImageIcon className="w-5 h-5" />
            Imagens
          </CardTitle>
          <CardDescription>
            Faça upload do logotipo e banner principal
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="logo">Logotipo</Label>
            <div className="flex items-center gap-4">
              <Input
                id="logo"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload("logo", file);
                }}
                disabled={uploadingLogo}
                className="cursor-pointer"
              />
              {uploadingLogo && (
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Recomendado: PNG ou SVG com fundo transparente, tamanho máximo 2MB
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="banner">Banner Hero</Label>
            <div className="flex items-center gap-4">
              <Input
                id="banner"
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) handleImageUpload("hero_banner", file);
                }}
                disabled={uploadingBanner}
                className="cursor-pointer"
              />
              {uploadingBanner && (
                <Loader2 className="w-5 h-5 animate-spin text-primary" />
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Recomendado: JPG ou PNG, proporção 16:9, tamanho máximo 5MB
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Current Content Preview */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Conteúdo Atual</CardTitle>
          <CardDescription>
            Visualize todo o conteúdo cadastrado
          </CardDescription>
        </CardHeader>
        <CardContent>
          {content && content.length > 0 ? (
            <div className="space-y-4">
              {content.map((item) => (
                <div key={item.id} className="border border-border rounded-lg p-4">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="font-semibold text-sm text-foreground">{item.key}</p>
                      <p className="text-xs text-muted-foreground mb-2">Tipo: {item.type}</p>
                      {item.type === "image" ? (
                        <img 
                          src={item.value} 
                          alt={item.key} 
                          className="max-w-xs max-h-32 object-contain border border-border rounded"
                        />
                      ) : (
                        <p className="text-sm text-muted-foreground line-clamp-3">{item.value}</p>
                      )}
                    </div>
                  </div>
                  <p className="text-xs text-muted-foreground mt-2">
                    Atualizado em: {new Date(item.updatedAt).toLocaleString('pt-BR')}
                  </p>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum conteúdo cadastrado ainda
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
