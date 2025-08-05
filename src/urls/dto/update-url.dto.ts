import { IsUrl } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class UpdateUrlDto {
  @ApiProperty({ example: 'https://www.novosite.com', description: 'Nova URL original para atualizar' })
  @IsUrl()
  originalUrl: string;
}
