import * as path from 'path';
import * as dotenv from 'dotenv';

// Os testes de integração rodam fora do bootstrap do Nest (que carrega
// `.env` via `@nestjs/config`/`ConfigModule`), então precisam carregar
// `backend/.env` explicitamente antes de qualquer teste rodar.
dotenv.config({ path: path.resolve(__dirname, '../../.env') });
