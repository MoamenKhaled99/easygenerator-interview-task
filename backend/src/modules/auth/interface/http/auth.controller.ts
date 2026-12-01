import { Body, Controller, Get, HttpCode, HttpStatus, Post, UseGuards } from '@nestjs/common';
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Result } from '../../../../shared/application/result';
import { SignUpUseCase } from '../../application/use-cases/sign-up.use-case';
import { SignInUseCase } from '../../application/use-cases/sign-in.use-case';
import { RefreshTokensUseCase } from '../../application/use-cases/refresh-tokens.use-case';
import { LogoutUseCase } from '../../application/use-cases/logout.use-case';
import { GetProfileUseCase } from '../../application/use-cases/get-profile.use-case';
import { JwtAuthGuard } from '../../infrastructure/guards/jwt-auth.guard';
import { AuthenticatedUser } from '../../infrastructure/strategies/jwt.strategy';
import { CurrentUser } from './current-user.decorator';
import { SignUpDto } from './dtos/sign-up.dto';
import { SignInDto } from './dtos/sign-in.dto';
import { RefreshDto } from './dtos/refresh.dto';

/** Unwraps a use-case Result; a failure is thrown and handled by the global filter. */
function unwrap<T>(result: Result<T>): T {
  if (result.isFailure) {
    throw result.error;
  }
  return result.value;
}

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly signUp: SignUpUseCase,
    private readonly signIn: SignInUseCase,
    private readonly refreshTokens: RefreshTokensUseCase,
    private readonly logout: LogoutUseCase,
    private readonly getProfile: GetProfileUseCase,
  ) {}

  @Post('sign-up')
  @HttpCode(HttpStatus.CREATED)
  @ApiOperation({ summary: 'Register a new account and start a session' })
  async signUpHandler(@Body() dto: SignUpDto) {
    return unwrap(await this.signUp.execute(dto));
  }

  @Post('sign-in')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate and start a session' })
  async signInHandler(@Body() dto: SignInDto) {
    return unwrap(await this.signIn.execute(dto));
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Rotate tokens using a valid refresh token' })
  async refreshHandler(@Body() dto: RefreshDto) {
    return unwrap(await this.refreshTokens.execute(dto));
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'End the session by revoking the refresh token' })
  async logoutHandler(@CurrentUser() user: AuthenticatedUser): Promise<void> {
    unwrap(await this.logout.execute({ userId: user.id }));
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get the current authenticated user (protected)' })
  async meHandler(@CurrentUser() user: AuthenticatedUser) {
    return unwrap(await this.getProfile.execute({ userId: user.id }));
  }
}
