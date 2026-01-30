import { Request, Response } from "express";
import { createPayment, createWebhookLog, getPaymentByTransactionId, getUserByEmail, updateUserPaymentStatus } from "./db";
import { notifyOwner } from "./_core/notification";

const EXPECTED_AMOUNT = "97.00"; // Valor do ebook em reais

export async function handleInfinitePayWebhook(req: Request, res: Response) {
  try {
    const payload = req.body;
    
    // Log do webhook recebido
    console.log("[InfinitePay Webhook] Received:", JSON.stringify(payload, null, 2));

    // Validar campos obrigatórios
    const { transaction_id, status, amount, customer_email } = payload;

    if (!transaction_id || !status || !amount || !customer_email) {
      await createWebhookLog({
        transactionId: transaction_id || null,
        status: status || null,
        payload: JSON.stringify(payload),
        processed: false,
        error: "Missing required fields: transaction_id, status, amount, or customer_email"
      });
      
      return res.status(400).json({ 
        success: false, 
        error: "Missing required fields" 
      });
    }

    // Validar se o status é paid ou approved
    const validStatuses = ["paid", "approved"];
    if (!validStatuses.includes(status.toLowerCase())) {
      await createWebhookLog({
        transactionId: transaction_id,
        status: status,
        payload: JSON.stringify(payload),
        processed: false,
        error: `Invalid status: ${status}. Expected: paid or approved`
      });
      
      return res.status(200).json({ 
        success: true, 
        message: "Webhook received but status not processed" 
      });
    }

    // Verificar se a transação já foi processada
    const existingPayment = await getPaymentByTransactionId(transaction_id);
    if (existingPayment) {
      console.log("[InfinitePay Webhook] Transaction already processed:", transaction_id);
      
      await createWebhookLog({
        transactionId: transaction_id,
        status: status,
        payload: JSON.stringify(payload),
        processed: false,
        error: "Transaction already processed"
      });
      
      return res.status(200).json({ 
        success: true, 
        message: "Transaction already processed" 
      });
    }

    // Validar o valor do pagamento
    const amountStr = String(amount);
    if (amountStr !== EXPECTED_AMOUNT) {
      await createWebhookLog({
        transactionId: transaction_id,
        status: status,
        payload: JSON.stringify(payload),
        processed: false,
        error: `Invalid amount: ${amount}. Expected: ${EXPECTED_AMOUNT}`
      });
      
      return res.status(400).json({ 
        success: false, 
        error: "Invalid payment amount" 
      });
    }

    // Buscar usuário pelo email
    const user = await getUserByEmail(customer_email);
    if (!user) {
      await createWebhookLog({
        transactionId: transaction_id,
        status: status,
        payload: JSON.stringify(payload),
        processed: false,
        error: `User not found with email: ${customer_email}`
      });
      
      return res.status(404).json({ 
        success: false, 
        error: "User not found" 
      });
    }

    // Processar pagamento
    await createPayment({
      userId: user.id,
      transactionId: transaction_id,
      amount: amountStr,
      status: status,
      customerEmail: customer_email,
      webhookPayload: JSON.stringify(payload),
      processedAt: new Date()
    });

    // Atualizar status do usuário
    await updateUserPaymentStatus(user.id, transaction_id, amountStr);

    // Registrar log de sucesso
    await createWebhookLog({
      transactionId: transaction_id,
      status: status,
      payload: JSON.stringify(payload),
      processed: true,
      error: null
    });

    // Notificar o administrador por email
    try {
      await notifyOwner({
        title: "💰 Novo Pagamento Confirmado!",
        content: `
Novo pagamento confirmado na plataforma EbookPro:

**Cliente:** ${user.name || customer_email}
**Email:** ${customer_email}
**Valor:** R$ ${amount}
**ID da Transação:** ${transaction_id}
**Status:** ${status}
**Data:** ${new Date().toLocaleString('pt-BR')}

O acesso ao ebook foi liberado automaticamente para o usuário.
        `.trim()
      });
      console.log("[InfinitePay Webhook] Owner notification sent successfully");
    } catch (notificationError) {
      console.error("[InfinitePay Webhook] Failed to send owner notification:", notificationError);
      // Não falhar o webhook se a notificação falhar
    }

    console.log("[InfinitePay Webhook] Payment processed successfully:", transaction_id);

    return res.status(200).json({ 
      success: true, 
      message: "Payment processed successfully" 
    });

  } catch (error) {
    console.error("[InfinitePay Webhook] Error processing webhook:", error);
    
    try {
      await createWebhookLog({
        transactionId: req.body?.transaction_id || null,
        status: req.body?.status || null,
        payload: JSON.stringify(req.body),
        processed: false,
        error: error instanceof Error ? error.message : "Unknown error"
      });
    } catch (logError) {
      console.error("[InfinitePay Webhook] Failed to create error log:", logError);
    }

    return res.status(500).json({ 
      success: false, 
      error: "Internal server error" 
    });
  }
}
