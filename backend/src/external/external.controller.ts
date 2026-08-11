import { Controller, Get } from '@nestjs/common';
import { ExternalService } from './external.service';

@Controller('external')
export class ExternalController {
  constructor(private readonly externalService: ExternalService) {}

  @Get('users')
  getUsers() {
    return this.externalService.getUsers();
  }
}
