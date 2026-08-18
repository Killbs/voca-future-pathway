import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsIn, IsOptional } from 'class-validator';

/**
 * Query string de `GET /me/test-result`. `testType` omitido = `"enneagram"`
 * (mesmo comportamento de sempre — ver `MeService.getLatestTestResult`).
 * `?testType=riasec` é o que a tela de resultado do RIASEC (próxima tarefa,
 * outro agente) usa para buscar o próprio resultado mais recente sem
 * "roubar" o resultado de Eneagrama que `GET /me` expõe.
 */
export class GetTestResultQueryDto {
  @ApiPropertyOptional({
    enum: ['enneagram', 'riasec'],
    default: 'enneagram',
    description: 'Filtra o resultado mais recente por tipo de teste. Omitido = "enneagram".',
  })
  @IsOptional()
  @IsIn(['enneagram', 'riasec'])
  testType?: 'enneagram' | 'riasec';
}
