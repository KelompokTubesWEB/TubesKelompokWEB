import { BadGatewayException } from '@nestjs/common';
import { AiService } from './ai.service';
describe('AiService', () => {
 it('rejects when provider key is missing', async () => {
   const config: any = { get: () => undefined };
   const service = new AiService(config);
   await expect(service.parseTask('pilah sampah')).rejects.toBeInstanceOf(BadGatewayException);
 });
});
