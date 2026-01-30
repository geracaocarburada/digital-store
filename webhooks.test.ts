import { describe, expect, it, vi, beforeEach } from "vitest";
import type { Request, Response } from "express";
import { handleInfinitePayWebhook } from "./webhooks";

// Mock das funções de banco de dados
vi.mock("./db", () => ({
  createPayment: vi.fn(),
  createWebhookLog: vi.fn(),
  getPaymentByTransactionId: vi.fn(),
  getUserByEmail: vi.fn(),
  updateUserPaymentStatus: vi.fn(),
}));

// Mock da função de notificação
vi.mock("./_core/notification", () => ({
  notifyOwner: vi.fn().mockResolvedValue(true),
}));

describe("InfinitePay Webhook Handler", () => {
  let mockReq: Partial<Request>;
  let mockRes: Partial<Response>;
  let jsonMock: ReturnType<typeof vi.fn>;
  let statusMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    jsonMock = vi.fn();
    statusMock = vi.fn(() => ({ json: jsonMock }));
    
    mockRes = {
      status: statusMock as unknown as Response["status"],
      json: jsonMock,
    };

    // Reset dos mocks
    vi.clearAllMocks();
  });

  it("deve rejeitar webhook com campos obrigatórios faltando", async () => {
    mockReq = {
      body: {
        transaction_id: "test123",
        // Faltando status, amount, customer_email
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      error: "Missing required fields",
    });
  });

  it("deve aceitar mas não processar status inválido", async () => {
    mockReq = {
      body: {
        transaction_id: "test123",
        status: "pending",
        amount: "97.00",
        customer_email: "test@example.com",
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      message: "Webhook received but status not processed",
    });
  });

  it("deve rejeitar valor de pagamento incorreto", async () => {
    const { getUserByEmail } = await import("./db");
    vi.mocked(getUserByEmail).mockResolvedValue({
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@example.com",
      loginMethod: "manus",
      role: "user",
      paid: false,
      paidAt: null,
      transactionId: null,
      accessEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });

    const { getPaymentByTransactionId } = await import("./db");
    vi.mocked(getPaymentByTransactionId).mockResolvedValue(undefined);

    mockReq = {
      body: {
        transaction_id: "test123",
        status: "paid",
        amount: "50.00", // Valor incorreto
        customer_email: "test@example.com",
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(400);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      error: "Invalid payment amount",
    });
  });

  it("deve processar webhook válido com sucesso", async () => {
    const { getUserByEmail, getPaymentByTransactionId, createPayment, updateUserPaymentStatus, createWebhookLog } = await import("./db");
    
    vi.mocked(getUserByEmail).mockResolvedValue({
      id: 1,
      openId: "test-user",
      name: "Test User",
      email: "test@example.com",
      loginMethod: "manus",
      role: "user",
      paid: false,
      paidAt: null,
      transactionId: null,
      accessEnabled: false,
      createdAt: new Date(),
      updatedAt: new Date(),
      lastSignedIn: new Date(),
    });

    vi.mocked(getPaymentByTransactionId).mockResolvedValue(undefined);
    vi.mocked(createPayment).mockResolvedValue(undefined);
    vi.mocked(updateUserPaymentStatus).mockResolvedValue(undefined);
    vi.mocked(createWebhookLog).mockResolvedValue(undefined);

    mockReq = {
      body: {
        transaction_id: "test123",
        status: "paid",
        amount: "97.00",
        customer_email: "test@example.com",
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      message: "Payment processed successfully",
    });
    expect(createPayment).toHaveBeenCalled();
    expect(updateUserPaymentStatus).toHaveBeenCalled();
  });

  it("deve rejeitar transação já processada", async () => {
    const { getPaymentByTransactionId } = await import("./db");
    
    vi.mocked(getPaymentByTransactionId).mockResolvedValue({
      id: 1,
      userId: 1,
      transactionId: "test123",
      amount: "97.00",
      status: "paid",
      customerEmail: "test@example.com",
      webhookPayload: "{}",
      processedAt: new Date(),
      createdAt: new Date(),
    });

    mockReq = {
      body: {
        transaction_id: "test123",
        status: "paid",
        amount: "97.00",
        customer_email: "test@example.com",
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(200);
    expect(jsonMock).toHaveBeenCalledWith({
      success: true,
      message: "Transaction already processed",
    });
  });

  it("deve rejeitar quando usuário não é encontrado", async () => {
    const { getUserByEmail, getPaymentByTransactionId } = await import("./db");
    
    vi.mocked(getPaymentByTransactionId).mockResolvedValue(undefined);
    vi.mocked(getUserByEmail).mockResolvedValue(undefined);

    mockReq = {
      body: {
        transaction_id: "test123",
        status: "paid",
        amount: "97.00",
        customer_email: "notfound@example.com",
      },
    };

    await handleInfinitePayWebhook(mockReq as Request, mockRes as Response);

    expect(statusMock).toHaveBeenCalledWith(404);
    expect(jsonMock).toHaveBeenCalledWith({
      success: false,
      error: "User not found",
    });
  });
});
