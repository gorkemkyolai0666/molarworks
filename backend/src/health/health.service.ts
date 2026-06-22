import { Injectable } from '@nestjs/common';

@Injectable()
export class HealthService {
  check() {
    return { status: 'ok', service: 'molarworks-api', timestamp: new Date().toISOString() };
  }
}
