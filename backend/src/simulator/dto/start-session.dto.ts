import { ApiProperty } from '@nestjs/swagger';
import { IsIn, IsString } from 'class-validator';
import { PROFESSION_STORIES } from '../story-beats';

/**
 * Chaves permitidas derivadas do próprio registro de referências
 * (`PROFESSION_STORIES`), não duplicadas à mão — se uma 6ª profissão for
 * adicionada em `story-beats/index.ts`, este DTO já passa a aceitá-la sem
 * precisar editar dois lugares.
 */
const ALLOWED_PROFESSION_KEYS = Object.keys(PROFESSION_STORIES);

/**
 * POST /simulator/sessions — `professionKey` é sempre seleção de um enum
 * fechado (as chaves de `PROFESSION_STORIES`), NUNCA texto livre
 * interpretado pelo modelo. `@IsIn` rejeita qualquer valor fora das 5
 * chaves com 400, antes de qualquer chamada à Anthropic — o conteúdo real
 * do prompt (título, beats, situação, tensão) sempre vem de
 * `PROFESSION_STORIES[professionKey]` do servidor; o client nunca envia
 * texto de narrativa/situação, só a chave. Mesma decisão de segurança que
 * já existia pra "dev_software" fixo, generalizada pra 5 chaves.
 */
export class StartSessionDto {
  @ApiProperty({ enum: ALLOWED_PROFESSION_KEYS, description: 'Chave de uma das profissões com simulação real disponível.' })
  @IsString()
  @IsIn(ALLOWED_PROFESSION_KEYS)
  professionKey!: string;
}
