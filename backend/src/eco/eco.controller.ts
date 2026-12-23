import {
  Body,
  Controller,
  Delete,
  ForbiddenException,
  Get,
  Inject,
  Param,
  Patch,
  Post,
  Req,
  UseGuards,
  UseInterceptors,
} from '@nestjs/common';
import { CACHE_MANAGER, CacheInterceptor } from '@nestjs/cache-manager';
import { Cache } from 'cache-manager';
import { EcoService } from './eco.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { CreatePickupDto } from './dto/create-pickup.dto';
import { CreateBankDto } from './dto/create-bank.dto';
import { UpdatePickupStatusDto } from './dto/update-pickup-status.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller()
export class EcoController {
  constructor(
    private eco: EcoService,
    @Inject(CACHE_MANAGER) private cacheManager: Cache,
  ) {}

  private assertPengepul(req: any) {
    if (req.user?.role !== 'pengepul') {
      throw new ForbiddenException('Hanya akun Pengepul yang dapat mengakses fitur ini.');
    }
  }

  private async clearBankCache() {
    try {
      await this.cacheManager.del('/api/banks');
      if (typeof (this.cacheManager as any).reset === 'function') {
        await (this.cacheManager as any).reset();
      }
    } catch {
      // Abaikan jika store cache tidak mendukung reset
    }
  }

  @UseInterceptors(CacheInterceptor)
  @Get('waste-types')
  wasteTypes() {
    return this.eco.getWasteTypes();
  }

  @UseInterceptors(CacheInterceptor)
  @Get('banks')
  banks() {
    return this.eco.getBanks();
  }

  @UseGuards(JwtAuthGuard)
  @Get('banks/mine')
  myBanks(@Req() req: any) {
    this.assertPengepul(req);
    return this.eco.getMyBanks(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Post('banks')
  async createBank(@Body() dto: CreateBankDto, @Req() req: any) {
    this.assertPengepul(req);
    const created = await this.eco.createBank(dto, req.user.userId);
    await this.clearBankCache();
    return created;
  }

  @UseGuards(JwtAuthGuard)
  @Delete('banks/:id')
  async deleteBank(@Param('id') id: string, @Req() req: any) {
    this.assertPengepul(req);
    const result = await this.eco.deleteBank(id, req.user.userId);
    await this.clearBankCache();
    return result;
  }

  @Get('banks/:id')
  bank(@Param('id') id: string) {
    return this.eco.getBank(id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('deposits/mine')
  myDeposits(@Req() req: any) {
    this.assertPengepul(req);
    return this.eco.getMyDeposits(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('deposits/user')
  userDeposits(@Req() req: any) {
    return this.eco.getUserDeposits(req.user.userId);
  }

  @Get('deposits')
  deposits() {
    return this.eco.getDeposits();
  }

  @UseGuards(JwtAuthGuard)
  @Post('deposits')
  createDeposit(@Body() dto: CreateDepositDto, @Req() req: any) {
    this.assertPengepul(req);
    return this.eco.createDeposit(dto, req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('pickup-requests/mine')
  myPickupRequests(@Req() req: any) {
    this.assertPengepul(req);
    return this.eco.getMyPickupRequests(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('pickup-requests/user')
  userPickupRequests(@Req() req: any) {
    return this.eco.getUserPickupRequests(req.user.userId);
  }

  @UseGuards(JwtAuthGuard)
  @Patch('pickup-requests/:id/status')
  updatePickupStatus(
    @Param('id') id: string,
    @Body() dto: UpdatePickupStatusDto,
    @Req() req: any,
  ) {
    this.assertPengepul(req);
    return this.eco.updatePickupStatus(id, dto, req.user.userId);
  }

  @Get('pickup-requests')
  pickupRequests() {
    return this.eco.getPickupRequests();
  }

  @UseGuards(JwtAuthGuard)
  @Post('pickup-requests')
  createPickup(@Body() dto: CreatePickupDto, @Req() req: any) {
    return this.eco.createPickup(dto, req.user.userId);
  }
}
