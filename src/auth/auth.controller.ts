import { Body, Controller, Post, Req, UseGuards, Get } from '@nestjs/common';
import { CreateUserDto } from '../user/user.dto';
import { AuthService } from './auth.service';
import { JwtRefreshGuard } from './jwt/jwt-refresh.guard';
import { JwtAuthGuard } from './jwt/jwt.guard';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('login')
  login(@Body() dto: CreateUserDto) {
    return this.authService.login(dto.login, dto.password);
  }

  @UseGuards(JwtRefreshGuard)
  @Post('refresh')
  refreshTokens(@Req() req) {
    const userId = req.user.userId;
    const oldRefreshToken = req.user.refreshToken;
    return this.authService.refreshTokens(userId, oldRefreshToken);
  }

  @UseGuards(JwtAuthGuard)
  @Post('logout')
  logout(@Req() req) {
    return this.authService.logout(req.user.userId);
  }
}
