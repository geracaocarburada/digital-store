import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { trpc } from "@/lib/trpc";
import { toast } from "sonner";
import { CheckCircle, Loader2, Upload, Trash2, FileText } from "lucide-react";

export default function EbookManagement() {
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [version, setVersion] = useState("");
  const [htmlFile, setHtmlFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);

  const { data: ebooks, isLoading, refetch } = trpc.ebookManagement.list.useQuery();
  
  const uploadMutation = trpc.ebookManagement.upload.useMutation({
    onSuccess: () => {
      toast.success("Ebook enviado com sucesso!");
      setTitle("");
      setDescription("");
      setVersion("");
      setHtmlFile(null);
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao enviar ebook: ${error.message}`);
    }
  });

  const activateMutation = trpc.ebookManagement.activate.useMutation({
    onSuccess: () => {
      toast.success("Ebook ativado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao ativar ebook: ${error.message}`);
    }
  });

  const deleteMutation = trpc.ebookManagement.delete.useMutation({
    onSuccess: () => {
      toast.success("Ebook deletado com sucesso!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Erro ao deletar ebook: ${error.message}`);
    }
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (file.type !== "text/html" && !file.name.endsWith(".html")) {
        toast.error("Por favor, selecione um arquivo HTML válido");
        return;
      }
      setHtmlFile(file);
    }
  };

  const handleUpload = async () => {
    if (!title || !version || !htmlFile) {
      toast.error("Por favor, preencha todos os campos obrigatórios");
      return;
    }

    setUploading(true);
    try {
      const htmlContent = await htmlFile.text();
      
      await uploadMutation.mutateAsync({
        title,
        description,
        version,
        htmlContent
      });
    } catch (error) {
      console.error("Upload error:", error);
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Upload Form */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Upload de Novo Ebook</CardTitle>
          <CardDescription>
            Envie um arquivo HTML com o conteúdo do ebook
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Título *</Label>
              <Input
                id="title"
                placeholder="Ex: Guia Completo de Marketing Digital"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="version">Versão *</Label>
              <Input
                id="version"
                placeholder="Ex: 1.0.0"
                value={version}
                onChange={(e) => setVersion(e.target.value)}
              />
            </div>
          </div>
          
          <div className="space-y-2">
            <Label htmlFor="description">Descrição (opcional)</Label>
            <Textarea
              id="description"
              placeholder="Breve descrição do ebook"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="htmlFile">Arquivo HTML *</Label>
            <div className="flex items-center gap-4">
              <Input
                id="htmlFile"
                type="file"
                accept=".html,text/html"
                onChange={handleFileChange}
                className="cursor-pointer"
              />
              {htmlFile && (
                <Badge variant="secondary" className="flex items-center gap-1">
                  <FileText className="w-3 h-3" />
                  {htmlFile.name}
                </Badge>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Apenas arquivos HTML são aceitos. O arquivo será armazenado de forma segura no S3.
            </p>
          </div>

          <Button 
            onClick={handleUpload} 
            disabled={uploading || !title || !version || !htmlFile}
            className="w-full md:w-auto"
          >
            {uploading ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Enviando...
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 mr-2" />
                Enviar Ebook
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      {/* Ebooks List */}
      <Card className="border-border">
        <CardHeader>
          <CardTitle>Ebooks Cadastrados</CardTitle>
          <CardDescription>
            Gerencie as versões do ebook e defina qual está ativa
          </CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            </div>
          ) : ebooks && ebooks.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Título</TableHead>
                  <TableHead>Versão</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Data de Upload</TableHead>
                  <TableHead>Ações</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {ebooks.map((ebook) => (
                  <TableRow key={ebook.id}>
                    <TableCell className="font-medium">{ebook.title}</TableCell>
                    <TableCell>
                      <Badge variant="outline">{ebook.version}</Badge>
                    </TableCell>
                    <TableCell>
                      {ebook.isActive ? (
                        <Badge variant="default" className="bg-green-600">
                          <CheckCircle className="w-3 h-3 mr-1" />
                          Ativo
                        </Badge>
                      ) : (
                        <Badge variant="secondary">Inativo</Badge>
                      )}
                    </TableCell>
                    <TableCell>
                      {new Date(ebook.createdAt).toLocaleDateString('pt-BR')}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {!ebook.isActive && (
                          <Button
                            size="sm"
                            variant="default"
                            onClick={() => activateMutation.mutate({ ebookId: ebook.id })}
                            disabled={activateMutation.isPending}
                          >
                            Ativar
                          </Button>
                        )}
                        {!ebook.isActive && (
                          <Button
                            size="sm"
                            variant="destructive"
                            onClick={() => {
                              if (confirm("Tem certeza que deseja deletar este ebook?")) {
                                deleteMutation.mutate({ ebookId: ebook.id });
                              }
                            }}
                            disabled={deleteMutation.isPending}
                          >
                            <Trash2 className="w-4 h-4" />
                          </Button>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum ebook cadastrado. Faça o upload do primeiro ebook acima.
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
