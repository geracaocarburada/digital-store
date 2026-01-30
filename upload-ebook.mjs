import { readFileSync } from 'fs';
import { storagePut } from '../server/storage.js';
import { getDb } from '../server/db.js';
import { ebooks } from '../drizzle/schema.js';
import { eq } from 'drizzle-orm';

async function uploadEbook() {
  try {
    console.log('📚 Iniciando upload do ebook...');
    
    // Ler arquivo HTML sem modificações
    const htmlPath = './client/public/ebook.html';
    const htmlContent = readFileSync(htmlPath, 'utf-8');
    
    console.log(`✓ Arquivo lido: ${htmlPath}`);
    console.log(`✓ Tamanho: ${(htmlContent.length / 1024 / 1024).toFixed(2)} MB`);
    
    // Upload para S3 sem modificações
    const fileKey = `ebooks/GUIA_WEBER40_GERACAO_CARBURADA-1.0.0.html`;
    
    console.log('⏳ Enviando para S3...');
    const { url } = await storagePut(
      fileKey,
      Buffer.from(htmlContent, 'utf-8'),
      'text/html; charset=utf-8'
    );
    
    console.log(`✓ Upload concluído!`);
    console.log(`✓ URL: ${url}`);
    console.log(`✓ Chave: ${fileKey}`);
    
    // Registrar no banco de dados
    const db = await getDb();
    if (!db) {
      throw new Error('Database not available');
    }
    
    // Desativar ebooks anteriores
    await db.update(ebooks)
      .set({ isActive: false })
      .where(eq(ebooks.isActive, true));
    
    // Inserir novo ebook
    const result = await db.insert(ebooks).values({
      title: 'Guia Weber 40 - Geração Carburada',
      description: 'Manual Técnico Weber 40 para Opala 4 e 6 Cilindros',
      fileKey: fileKey,
      fileUrl: url,
      version: '1.0.0',
      isActive: true,
      uploadedBy: 1 // Admin user
    });
    
    console.log(`✓ Ebook registrado no banco de dados`);
    console.log(`✓ ID: ${result[0].insertId}`);
    console.log('\n✅ Upload do ebook concluído com sucesso!');
    
  } catch (error) {
    console.error('❌ Erro ao fazer upload do ebook:', error);
    process.exit(1);
  }
}

uploadEbook();
