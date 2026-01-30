import { useState } from "react";
import { trpc } from "@/lib/trpc";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { toast } from "sonner";
import { Search, CheckCircle, XCircle, Eye } from "lucide-react";
import { format } from "date-fns";
import { ptBR } from "date-fns/locale";

export default function AdminUserManagement() {
  const [searchEmail, setSearchEmail] = useState("");
  const [selectedUser, setSelectedUser] = useState<any>(null);
  const [showPaymentHistory, setShowPaymentHistory] = useState(false);

  const { data: users, isLoading: loadingUsers, refetch: refetchUsers } = trpc.admin.users.list.useQuery();
  const { data: payments, isLoading: loadingPayments } = trpc.admin.payments.list.useQuery();

  const searchQuery = trpc.admin.users.search.useQuery(
    { email: searchEmail },
    { enabled: false }
  );

  const togglePaidMutation = trpc.admin.users.togglePaid.useMutation({
    onSuccess: () => {
      toast.success("Status de pagamento atualizado!");
      refetchUsers();
    },
    onError: (error: any) => {
      toast.error(`Erro ao atualizar: ${error.message}`);
    }
  });

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchEmail.trim()) {
      refetchUsers();
      return;
    }
    await searchQuery.refetch();
  };

  const handleTogglePaid = (userId: number, currentPaid: boolean) => {
    togglePaidMutation.mutate({ userId, paid: !currentPaid });
  };

  const handleViewPayments = (user: any) => {
    setSelectedUser(user);
    setShowPaymentHistory(true);
  };

  const userPayments = selectedUser
    ? payments?.filter((p) => p.customerEmail === selectedUser.email) || []
    : [];

  const displayUsers = searchEmail.trim() ? searchQuery.data : users;

  return (
    <div className="space-y-6">
      {/* Search Bar */}
      <Card>
        <CardHeader>
          <CardTitle>Buscar Usuários</CardTitle>
          <CardDescription>Procure por email para encontrar usuários específicos</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Digite o email do usuário..."
                value={searchEmail}
                onChange={(e) => setSearchEmail(e.target.value)}
                className="pl-10"
              />
            </div>
            <Button type="submit" disabled={searchQuery.isFetching}>
              {searchQuery.isFetching ? "Buscando..." : "Buscar"}
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setSearchEmail("");
                refetchUsers();
              }}
            >
              Limpar
            </Button>
          </form>
        </CardContent>
      </Card>

      {/* Users Table */}
      <Card>
        <CardHeader>
          <CardTitle>Usuários ({displayUsers?.length || 0})</CardTitle>
          <CardDescription>Gerencie status de pagamento e acesso dos usuários</CardDescription>
        </CardHeader>
        <CardContent>
          {loadingUsers || searchQuery.isFetching ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : (displayUsers?.length ?? 0) > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Nome</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Pago em</TableHead>
                    <TableHead>Ações</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {(displayUsers || []).map((user: any) => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name || "N/A"}</TableCell>
                      <TableCell>{user.email || "N/A"}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {user.paid ? (
                            <>
                              <CheckCircle className="h-4 w-4 text-green-600" />
                              <Badge variant="default" className="bg-green-600">
                                Pago
                              </Badge>
                            </>
                          ) : (
                            <>
                              <XCircle className="h-4 w-4 text-red-600" />
                              <Badge variant="secondary">Não Pago</Badge>
                            </>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        {user.paidAt ? format(new Date(user.paidAt), "dd/MM/yyyy HH:mm", { locale: ptBR }) : "-"}
                      </TableCell>
                      <TableCell className="space-x-2">
                        <Button
                          size="sm"
                          variant={user.paid ? "destructive" : "default"}
                          onClick={() => handleTogglePaid(user.id, user.paid)}
                          disabled={togglePaidMutation.isPending}
                        >
                          {user.paid ? "Revogar" : "Liberar"}
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleViewPayments(user)}
                        >
                          <Eye className="h-4 w-4 mr-1" />
                          Pagamentos
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum usuário encontrado
            </div>
          )}
        </CardContent>
      </Card>

      {/* Payment History Dialog */}
      <Dialog open={showPaymentHistory} onOpenChange={setShowPaymentHistory}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Histórico de Pagamentos</DialogTitle>
            <DialogDescription>
              {selectedUser?.name} ({selectedUser?.email})
            </DialogDescription>
          </DialogHeader>

          {loadingPayments ? (
            <div className="flex justify-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
            </div>
          ) : userPayments.length > 0 ? (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>ID Transação</TableHead>
                    <TableHead>Valor</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead>Data</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {userPayments.map((payment: any) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-mono text-sm">{payment.transactionId}</TableCell>
                      <TableCell>R$ {parseFloat(payment.amount).toFixed(2)}</TableCell>
                      <TableCell>
                        <Badge
                          variant={
                            payment.status === "paid" || payment.status === "approved"
                              ? "default"
                              : "secondary"
                          }
                          className={
                            payment.status === "paid" || payment.status === "approved"
                              ? "bg-green-600"
                              : ""
                          }
                        >
                          {payment.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {format(new Date(payment.createdAt), "dd/MM/yyyy HH:mm", { locale: ptBR })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              Nenhum pagamento encontrado para este usuário
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
