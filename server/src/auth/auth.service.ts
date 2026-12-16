import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcryptjs';
import { User } from '../users/user.entity';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { JwtPayload } from './strategies/jwt.strategy';

const SALT_ROUNDS = 10;

@Injectable()
export class AuthService {
  constructor(
    private readonly usersService: UsersService,
    private readonly jwtService: JwtService,
    private readonly config: ConfigService,
  ) {}

  async register(dto: RegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) throw new ConflictException('该邮箱已被注册');

    const passwordHash = await bcrypt.hash(dto.password, SALT_ROUNDS);
    const user = await this.usersService.create({
      email: dto.email,
      name: dto.name,
      passwordHash,
    });
    const tokens = await this.issueTokens(user);

    return {
      user: this.usersService.toPublic(user),
      ...tokens,
    };
  }

  async login(dto: LoginDto) {
    const user = await this.usersService.findByEmail(dto.email);
    if (!user) throw new UnauthorizedException('邮箱或密码错误');

    const matched = await bcrypt.compare(dto.password, user.passwordHash);
    if (!matched) throw new UnauthorizedException('邮箱或密码错误');

    const tokens = await this.issueTokens(user);
    return {
      user: this.usersService.toPublic(user),
      ...tokens,
    };
  }

  /** 用 httpOnly cookie 中的 refresh token 换新的 access token（并轮换 refresh token） */
  async refresh(refreshToken?: string) {
    if (!refreshToken) throw new UnauthorizedException('缺少 refresh token');

    let payload: JwtPayload;
    try {
      payload = await this.jwtService.verifyAsync<JwtPayload>(refreshToken, {
        secret: this.config.get<string>('auth.jwtSecret'),
      });
    } catch {
      throw new UnauthorizedException('refresh token 无效或已过期');
    }

    if (payload.type !== 'refresh') {
      throw new UnauthorizedException('refresh token 类型错误');
    }

    const user = await this.usersService.findById(payload.sub);
    if (user.tokenVersion !== payload.tv) {
      throw new UnauthorizedException('会话已失效，请重新登录');
    }

    const tokens = await this.issueTokens(user);
    return {
      accessToken: tokens.accessToken,
      refreshToken: tokens.refreshToken,
    };
  }

  async logout(userId: number): Promise<void> {
    await this.usersService.incrementTokenVersion(userId);
  }

  private async issueTokens(user: User) {
    const claims = {
      sub: user.id,
      email: user.email,
      role: user.role,
      tv: user.tokenVersion,
    };
    const secret = this.config.get<string>('auth.jwtSecret');

    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { ...claims, type: 'access' },
        { secret, expiresIn: this.config.get<string>('auth.accessExpiresIn') },
      ),
      this.jwtService.signAsync(
        { ...claims, type: 'refresh' },
        { secret, expiresIn: this.config.get<string>('auth.refreshExpiresIn') },
      ),
    ]);

    return { accessToken, refreshToken };
  }
}
