import { IsUrl } from 'class-validator';

import { ApiProperty } from '@nestjs/swagger';

export class CreateUrlDto {
  @ApiProperty({ example: 'https://www.google.com', description: 'URL original a ser encurtada' })
  @IsUrl()
  originalUrl: string;
}
