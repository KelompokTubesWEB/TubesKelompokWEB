import { Body, Controller, Post, UseGuards } from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ParseTaskDto } from './dto/parse-task.dto';
import { AiService } from './ai.service';

@Controller('ai')
@UseGuards(JwtAuthGuard)
export class AiController {
  constructor(private ai: AiService) {}

  @Post('chat')
  @Throttle({ default: { ttl: 60000, limit: 10 } })
  chat(@Body() dto: ParseTaskDto) {
    return this.ai.chat(dto.text);
  }

  @Post('parse-task')
  @Throttle({ default: { ttl: 60000, limit: 5 } })
  parseTask(@Body() dto: ParseTaskDto) {
    return this.ai.parseTask(dto.text);
  }
}
