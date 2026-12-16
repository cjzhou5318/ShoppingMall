import { Controller, Get } from '@nestjs/common';

@Controller()
export class AppController {
  @Get()
  index() {
    return {
      name: 'Shop API',
      version: '1.0.0',
      docs: '/api/docs',
    };
  }
}
