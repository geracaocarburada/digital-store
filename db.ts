import { eq, desc } from "drizzle-orm";
import { drizzle } from "drizzle-orm/mysql2";
import { InsertUser, users, payments, InsertPayment, webhookLogs, InsertWebhookLog, ebooks, platformSettings, productPricing, auditLogs, InsertAuditLog } from "../drizzle/schema";
import { ENV } from './_core/env';

let _db: ReturnType<typeof drizzle> | null = null;

// Lazily create the drizzle instance so local tooling can run without a DB.
export async function getDb() {
  if (!_db && process.env.DATABASE_URL) {
    try {
      _db = drizzle(process.env.DATABASE_URL);
    } catch (error) {
      console.warn("[Database] Failed to connect:", error);
      _db = null;
    }
  }
  return _db;
}

export async function upsertUser(user: InsertUser): Promise<void> {
  if (!user.openId) {
    throw new Error("User openId is required for upsert");
  }

  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot upsert user: database not available");
    return;
  }

  try {
    const values: InsertUser = {
      openId: user.openId,
    };
    const updateSet: Record<string, unknown> = {};

    const textFields = ["name", "email", "loginMethod"] as const;
    type TextField = (typeof textFields)[number];

    const assignNullable = (field: TextField) => {
      const value = user[field];
      if (value === undefined) return;
      const normalized = value ?? null;
      values[field] = normalized;
      updateSet[field] = normalized;
    };

    textFields.forEach(assignNullable);

    if (user.lastSignedIn !== undefined) {
      values.lastSignedIn = user.lastSignedIn;
      updateSet.lastSignedIn = user.lastSignedIn;
    }
    if (user.role !== undefined) {
      values.role = user.role;
      updateSet.role = user.role;
    } else if (user.openId === ENV.ownerOpenId) {
      values.role = 'admin';
      updateSet.role = 'admin';
    }

    if (!values.lastSignedIn) {
      values.lastSignedIn = new Date();
    }

    if (Object.keys(updateSet).length === 0) {
      updateSet.lastSignedIn = new Date();
    }

    await db.insert(users).values(values).onDuplicateKeyUpdate({
      set: updateSet,
    });
  } catch (error) {
    console.error("[Database] Failed to upsert user:", error);
    throw error;
  }
}

export async function getUserByOpenId(openId: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.openId, openId)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function getUserByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    console.warn("[Database] Cannot get user: database not available");
    return undefined;
  }

  const result = await db.select().from(users).where(eq(users.email, email)).limit(1);

  return result.length > 0 ? result[0] : undefined;
}

export async function updateUserPaymentStatus(userId: number, transactionId: string, amount: string) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(users)
    .set({
      paid: true,
      paidAt: new Date(),
      transactionId: transactionId,
      accessEnabled: true,
      updatedAt: new Date()
    })
    .where(eq(users.id, userId));
}

export async function createPayment(payment: InsertPayment) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(payments).values(payment);
}

export async function getPaymentByTransactionId(transactionId: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db.select().from(payments).where(eq(payments.transactionId, transactionId)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function createWebhookLog(log: InsertWebhookLog) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(webhookLogs).values(log);
}

export async function getAllPayments() {
  const db = await getDb();
  if (!db) {
    return [];
  }

  return await db.select().from(payments).orderBy(desc(payments.createdAt));
}

export async function getAllUsers() {
  const db = await getDb();
  if (!db) {
    return [];
  }

  return await db.select().from(users).orderBy(desc(users.createdAt));
}

export async function toggleUserAccess(userId: number, accessEnabled: boolean) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(users)
    .set({ accessEnabled, updatedAt: new Date() })
    .where(eq(users.id, userId));
}

export async function getActiveEbook() {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db.select().from(ebooks).where(eq(ebooks.isActive, true)).limit(1);
  return result.length > 0 ? result[0] : undefined;
}

export async function getAllEbooks() {
  const db = await getDb();
  if (!db) {
    return [];
  }

  return await db.select().from(ebooks).orderBy(desc(ebooks.createdAt));
}


// Admin functions

export async function updateUserPaidStatus(userId: number, paid: boolean) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.update(users)
    .set({ 
      paid, 
      accessEnabled: paid,
      updatedAt: new Date() 
    })
    .where(eq(users.id, userId));
}

export async function getProductPricing() {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db.select().from(productPricing)
    .where(eq(productPricing.isActive, true))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updateProductPricing(price: string, checkoutUrl: string, adminId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const existing = await db.select().from(productPricing).limit(1);
  
  if (existing.length > 0) {
    await db.update(productPricing)
      .set({ 
        price: parseFloat(price) as any,
        checkoutUrl,
        updatedBy: adminId,
        updatedAt: new Date() 
      })
      .where(eq(productPricing.id, existing[0].id));
  } else {
    await db.insert(productPricing).values({
      productName: "Geração Carburada",
      price: parseFloat(price) as any,
      currency: "BRL",
      checkoutUrl,
      isActive: true,
      salesEnabled: true,
      updatedBy: adminId,
    } as any);
  }
}

export async function getPlatformSetting(key: string) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db.select().from(platformSettings)
    .where(eq(platformSettings.key, key))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}

export async function updatePlatformSetting(key: string, value: string, adminId: number) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  const existing = await db.select().from(platformSettings)
    .where(eq(platformSettings.key, key))
    .limit(1);
  
  if (existing.length > 0) {
    await db.update(platformSettings)
      .set({ 
        value,
        updatedBy: adminId,
        updatedAt: new Date() 
      })
      .where(eq(platformSettings.key, key));
  } else {
    await db.insert(platformSettings).values({
      key,
      value,
      type: "string",
      updatedBy: adminId,
    });
  }
}

export async function createAuditLog(log: InsertAuditLog) {
  const db = await getDb();
  if (!db) {
    throw new Error("Database not available");
  }

  await db.insert(auditLogs).values(log);
}

export async function getAuditLogs(limit: number = 100) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  return await db.select().from(auditLogs)
    .orderBy(desc(auditLogs.createdAt))
    .limit(limit);
}

export async function searchUsersByEmail(email: string) {
  const db = await getDb();
  if (!db) {
    return [];
  }

  return await db.select().from(users)
    .where(eq(users.email, email))
    .limit(10);
}

export async function getUserById(userId: number) {
  const db = await getDb();
  if (!db) {
    return undefined;
  }

  const result = await db.select().from(users)
    .where(eq(users.id, userId))
    .limit(1);
  
  return result.length > 0 ? result[0] : undefined;
}
