import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RefreshDto {
  @ApiProperty({ description: 'A valid, unexpired refresh token.' })
  @IsString()
  @IsNotEmpty({ message: 'A refresh token is required.' })
  refreshToken!: string;
}
