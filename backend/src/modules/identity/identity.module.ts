import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { USER_REPOSITORY } from './domain/user.repository';
import { PASSWORD_HASHER } from './domain/password-hasher.port';
import { IDENTITY_PORT } from './application/identity.port';
import { RegisterUserUseCase } from './application/use-cases/register-user.use-case';
import { IdentityFacade } from './application/identity.facade';
import { UserModel, UserSchema } from './infrastructure/persistence/user.schema';
import { MongooseUserRepository } from './infrastructure/persistence/mongoose-user.repository';
import { BcryptPasswordHasher } from './infrastructure/hashing/bcrypt-password-hasher';

/**
 * Identity bounded context. Wires domain ports to their infrastructure
 * implementations and exposes ONLY the inbound port (`IDENTITY_PORT`).
 */
@Module({
  imports: [MongooseModule.forFeature([{ name: UserModel.name, schema: UserSchema }])],
  providers: [
    RegisterUserUseCase,
    { provide: USER_REPOSITORY, useClass: MongooseUserRepository },
    { provide: PASSWORD_HASHER, useClass: BcryptPasswordHasher },
    { provide: IDENTITY_PORT, useClass: IdentityFacade },
  ],
  exports: [IDENTITY_PORT],
})
export class IdentityModule {}
