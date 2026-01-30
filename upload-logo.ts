import { storagePut } from '../server/storage';
import { readFileSync } from 'fs';

async function uploadLogo() {
  try {
    console.log('📸 Fazendo upload da logo Geração Carburada...');
    
    const logoBuffer = readFileSync('./client/public/logo-geracao-carburada.png');
    const result = await storagePut(
      'images/logo-geracao-carburada.png',
      logoBuffer,
      'image/png'
    );

    console.log('✓ Logo enviada para S3');
    console.log('✓ URL:', result.url);
    console.log('\n✅ Upload concluído com sucesso!');
  } catch (error) {
    console.error('❌ Erro ao fazer upload da logo:', error);
    process.exit(1);
  }
}

uploadLogo();
