import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { UserService } from 'src/user/user.service';
import { JwtPayload } from './jwt.interface';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private readonly userService: UserService,
    readonly configService: ConfigService,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
    });
  }

  async validate(payload: JwtPayload) {
    const tokenVersion = await this.userService.getAccessTokenVersionForAuth(
      payload.sub,
    );
    if (tokenVersion === null) {
      throw new UnauthorizedException();
    }
    if (tokenVersion !== payload.tokenVersion) {
      throw new UnauthorizedException();
    }
    
    const role = await this.userService.getRoleForAuth(payload.sub);

    if (!role) {
      throw new UnauthorizedException();
    }

    return { userId: payload.sub, role };
  }
}
