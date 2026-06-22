import { Injectable } from '@nestjs/common';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor() {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'molarworks-dev-secret',
    });
  }

  async validate(payload: { userId: string; laboratoryId: string }) {
    return { userId: payload.userId, laboratoryId: payload.laboratoryId };
  }
}
