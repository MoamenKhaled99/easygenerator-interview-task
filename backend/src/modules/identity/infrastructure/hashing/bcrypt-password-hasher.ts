import { Injectable } from '@nestjs/common';
import * as bcrypt from 'bcrypt';
import { PasswordHasher } from '../../domain/password-hasher.port';
import { HashedPassword } from '../../domain/value-objects/hashed-password.vo';
import { AppConfigService } from '../../../../shared/infrastructure/config/app-config.service';

@Injectable()
export class BcryptPasswordHasher implements PasswordHasher {
  constructor(private readonly config: AppConfigService) {}

  async hash(plain: string): Promise<HashedPassword> {
    const hash = await bcrypt.hash(plain, this.config.bcryptRounds);
    return HashedPassword.fromHash(hash);
  }

  compare(plain: string, hash: HashedPassword): Promise<boolean> {
    return bcrypt.compare(plain, hash.value);
  }
}
