import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, Matches, MaxLength, MinLength } from 'class-validator';

/**
 * Fail-fast HTTP validation. These rules mirror the domain value objects
 * (Email / UserName / Password) so clients get precise 400s before the
 * request reaches the use case.
 */
export class SignUpDto {
  @ApiProperty({ example: 'jane@example.com' })
  @IsEmail({}, { message: 'A valid email address is required.' })
  email!: string;

  @ApiProperty({ example: 'Jane Doe', minLength: 3 })
  @IsString()
  @MinLength(3, { message: 'Name must be at least 3 characters long.' })
  @MaxLength(100)
  name!: string;

  @ApiProperty({ example: 'Str0ng!pass', minLength: 8 })
  @IsString()
  @MinLength(8, { message: 'Password must be at least 8 characters long.' })
  @Matches(/^(?=.*[A-Za-z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/, {
    message:
      'Password must include at least one letter, one number, and one special character.',
  })
  password!: string;
}
