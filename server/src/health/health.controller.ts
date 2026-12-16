import { Controller, Get, Injectable } from '@nestjs/common';
import { InjectDataSource } from '@nestjs/typeorm';
import { DataSource } from 'typeorm';

@Injectable()
@Controller('health')
export class HealthController {
  constructor(@InjectDataSource() private readonly dataSource: DataSource) {}

  /** Liveness：进程存活即可 */
  @Get()
  live() {
    return { status: 'ok', timestamp: new Date().toISOString() };
  }

  /** Readiness：依赖数据库可用 */
  @Get('ready')
  async ready() {
    let database = 'ok';
    try {
      await this.dataSource.query('SELECT 1');
    } catch {
      database = 'error';
    }
    const ok = database === 'ok';
    return {
      status: ok ? 'ok' : 'degraded',
      checks: { database },
      timestamp: new Date().toISOString(),
    };
  }
}
