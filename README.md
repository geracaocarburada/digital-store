# Plataforma de Vendas de Ebook - EbookPro

Plataforma completa e moderna para vendas de ebook com área de membros, painel administrativo, integração com InfinitePay e sistema de proteção de conteúdo.

## 🚀 Funcionalidades

### Para Usuários
- ✅ Landing page moderna estilo SaaS com design responsivo
- ✅ Sistema de autenticação seguro via Manus OAuth
- ✅ Dashboard personalizado com status de pagamento
- ✅ Visualização do ebook HTML embutido (apenas para usuários pagos)
- ✅ Proteção de conteúdo com controle de acesso

### Para Administradores
- ✅ Painel administrativo completo
- ✅ Dashboard com estatísticas (usuários, compradores, receita)
- ✅ Gerenciamento de usuários (listar, ativar/desativar acesso)
- ✅ Histórico completo de pagamentos
- ✅ Upload de ebook HTML para S3 com controle de versões
- ✅ Gerenciamento de conteúdo da landing page (textos, imagens, banners)

### Integração de Pagamentos
- ✅ Webhook InfinitePay com validação completa
- ✅ Processamento automático de pagamentos
- ✅ Proteção contra processamento duplicado
- ✅ Notificação por email ao administrador
- ✅ Logs detalhados de webhooks

## 🛠️ Tecnologias

- **Frontend**: React 19, Tailwind CSS 4, shadcn/ui
- **Backend**: Express 4, tRPC 11
- **Banco de Dados**: MySQL/TiDB (via Drizzle ORM)
- **Autenticação**: Manus OAuth
- **Armazenamento**: AWS S3
- **Testes**: Vitest

## 📋 Pré-requisitos

- Node.js 22+
- pnpm 10+
- Conta Manus (para autenticação e hospedagem)
- Conta InfinitePay (para processar pagamentos)

## 🔧 Instalação

### 1. Clone o repositório
```bash
git clone <seu-repositorio>
cd ebook-platform
```

### 2. Instale as dependências
```bash
pnpm install
```

### 3. Configure as variáveis de ambiente

As seguintes variáveis já estão pré-configuradas pelo Manus:
- `DATABASE_URL` - String de conexão do banco de dados
- `JWT_SECRET` - Segredo para assinatura de tokens
- `VITE_APP_ID` - ID da aplicação OAuth
- `OAUTH_SERVER_URL` - URL do servidor OAuth
- `OWNER_OPEN_ID` - ID do proprietário (admin automático)

### 4. Execute as migrações do banco de dados
```bash
pnpm db:push
```

### 5. Inicie o servidor de desenvolvimento
```bash
pnpm dev
```

A aplicação estará disponível em `http://localhost:3000`

## 📦 Deploy

### Deploy no Manus (Recomendado)

A plataforma já está configurada para deploy automático no Manus:

1. Salve um checkpoint no painel de desenvolvimento
2. Clique no botão "Publish" no canto superior direito
3. Sua aplicação estará disponível em `https://seu-projeto.manus.space`

### Configurar Domínio Personalizado

1. Acesse o painel admin → Settings → Domains
2. Adicione seu domínio personalizado
3. Configure os registros DNS conforme instruções
4. Aguarde a propagação (até 48h)

## 🔐 Configuração do Webhook InfinitePay

### 1. URL do Webhook

Configure o seguinte endpoint no painel da InfinitePay:

```
https://seu-dominio.manus.space/api/webhooks/infinitepay
```

**Importante**: Substitua `seu-dominio.manus.space` pelo seu domínio real.

### 2. Formato do Payload

O webhook espera receber o seguinte formato JSON:

```json
{
  "transaction_id": "string",
  "status": "paid" | "approved",
  "amount": "97.00",
  "customer_email": "usuario@email.com",
  "signature": "opcional"
}
```

### 3. Validações Implementadas

- ✅ Verificação de campos obrigatórios
- ✅ Validação de status (apenas "paid" ou "approved")
- ✅ Proteção contra processamento duplicado
- ✅ Validação do valor do pagamento (R$ 97,00)
- ✅ Verificação de existência do usuário
- ✅ Logs completos de todas as requisições

### 4. Fluxo de Processamento

1. Webhook recebe a notificação da InfinitePay
2. Valida todos os campos e condições
3. Busca o usuário pelo email
4. Cria registro de pagamento no banco
5. Atualiza status do usuário (paid = true, accessEnabled = true)
6. Registra log do webhook
7. Envia notificação por email ao administrador
8. Retorna sucesso (HTTP 200)

### 5. Configurar Página de Sucesso

Após o pagamento ser confirmado na InfinitePay, o usuário será redirecionado para a página de sucesso em `/payment-success`. Esta página:

- Exibe confirmação de pagamento com dados do usuário
- Mostra instruções dos próximos passos
- Fornece link direto para acessar o ebook
- Oferece opção de voltar ao dashboard

A página verifica automaticamente se o usuário tem acesso ao ebook e exibe o botão de acesso quando disponível.

### 6. Testando o Webhook

Você pode testar o webhook usando curl:

```bash
curl -X POST https://seu-dominio.manus.space/api/webhooks/infinitepay \
  -H "Content-Type: application/json" \
  -d '{
    "transaction_id": "test_123456",
    "status": "paid",
    "amount": "97.00",
    "customer_email": "usuario@email.com"
  }'
```

## 👤 Acesso Administrativo

### Tornar-se Administrador

O proprietário do projeto (definido por `OWNER_OPEN_ID`) automaticamente recebe privilégios de administrador ao fazer login.

Para promover outros usuários a administradores:

1. Acesse o banco de dados via painel Manus
2. Localize o usuário na tabela `users`
3. Altere o campo `role` de `user` para `admin`

### Acessar o Painel Admin

1. Faça login na plataforma
2. No dashboard, clique em "Painel Admin" (visível apenas para admins)
3. Acesse as abas: Usuários, Pagamentos, Ebook, Conteúdo

## 📚 Visualizador de Ebook

### Acessar o Ebook

1. Faça login na plataforma
2. Acesse seu dashboard
3. Se já tiver pagado, clique em "Acessar Ebook"
4. O ebook será renderizado em um visualizador seguro

### Características do Visualizador

- **Renderização Segura**: Ebook renderizado em iframe com sandbox para máxima segurança
- **Sem Download**: Não é possível fazer download direto do arquivo
- **Autenticação Obrigatória**: Requer login e pagamento confirmado
- **Responsivo**: Funciona perfeitamente em desktop, tablet e mobile
- **Preservação Total**: 100% do design, layout e conteúdo original preservado
- **Compatibilidade**: Funciona em Chrome, Firefox, Safari e Edge

## 📚 Gerenciamento de Ebook

### Upload de Novo Ebook

1. Acesse o painel admin → aba "Ebook"
2. Preencha título, versão e descrição
3. Selecione o arquivo HTML do ebook
4. Clique em "Enviar Ebook"

O arquivo será automaticamente:
- Enviado para o S3 com URL protegida
- Definido como ativo (desativando versões anteriores)
- Disponibilizado para usuários com acesso pago

### Controle de Versões

- Cada upload cria uma nova versão do ebook
- Apenas um ebook pode estar ativo por vez
- Versões antigas ficam salvas e podem ser reativadas
- Não é possível deletar o ebook ativo

### Preservação de Conteúdo

O sistema garante 100% de preservação do arquivo original sem modificações

## 🎨 Personalização da Landing Page

### Editar Textos

1. Acesse o painel admin → aba "Conteúdo"
2. Edite os campos de texto (título hero, subtítulo, sobre)
3. Clique em "Salvar" para cada campo

### Upload de Imagens

1. Acesse o painel admin → aba "Conteúdo"
2. Faça upload do logotipo (PNG/SVG recomendado)
3. Faça upload do banner hero (JPG/PNG, proporção 16:9)

As imagens são automaticamente enviadas para o S3 e atualizadas na landing page.

## 💰 Configuração de Preços

O valor padrão do ebook é **R$ 97,00**.

Para alterar o preço:

1. Edite o arquivo `server/webhooks.ts`
2. Altere a constante `EXPECTED_AMOUNT`
3. Atualize o valor exibido no dashboard do usuário em `client/src/pages/Dashboard.tsx`

## 🔍 Logs e Monitoramento

### Logs de Webhook

Todos os webhooks recebidos são registrados na tabela `webhookLogs` com:
- Payload completo
- Status de processamento
- Mensagens de erro (se houver)
- Timestamp

### Logs de Pagamento

Todos os pagamentos confirmados são registrados na tabela `payments` com:
- ID da transação
- Valor
- Status
- Email do cliente
- Data de processamento

### Visualizar Logs

1. Acesse o painel admin → aba "Pagamentos"
2. Visualize o histórico completo de transações
3. Para logs detalhados, acesse o banco de dados diretamente

## 🧪 Testes

Execute os testes automatizados:

```bash
pnpm test
```

Os testes cobrem:
- ✅ Autenticação e logout
- ✅ Webhook InfinitePay (6 cenários)
- ✅ Validações de pagamento
- ✅ Controle de acesso

## 🛡️ Segurança

### Proteção de Conteúdo

- Ebook armazenado no S3 com URLs não enumeráveis
- Acesso validado via tRPC com verificação de pagamento
- Iframe com sandbox para prevenir downloads diretos
- Watermark com email do usuário

### Proteção de Rotas

- Rotas administrativas protegidas por role check
- Sessões JWT com httpOnly cookies
- Validação de permissões em todas as procedures

### Webhook Security

- Validação de campos obrigatórios
- Proteção contra replay attacks (transações duplicadas)
- Validação de valor do pagamento
- Logs completos para auditoria

## 📞 Suporte

Para dúvidas ou problemas:

1. Verifique os logs no painel Manus
2. Consulte a documentação do tRPC
3. Revise os testes em `server/*.test.ts`

## 📄 Licença

MIT License - veja o arquivo LICENSE para detalhes.

---

**Desenvolvido com ❤️ usando Manus**
