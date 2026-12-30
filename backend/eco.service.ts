import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDepositDto } from './dto/create-deposit.dto';
import { CreatePickupDto } from './dto/create-pickup.dto';
import { CreateBankDto } from './dto/create-bank.dto';
import { UpdatePickupStatusDto } from './dto/update-pickup-status.dto';

@Injectable()
export class EcoService {
  constructor(private prisma: PrismaService) {}

  getWasteTypes() {
    return this.prisma.wasteType.findMany({ orderBy: { name: 'asc' } });
  }

  getBanks() {
    return this.prisma.bank.findMany({ orderBy: { createdAt: 'desc' } });
  }

  getMyBanks(ownerId: string) {
    return this.prisma.bank.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getBank(id: string) {
    const bank = await this.prisma.bank.findUnique({ where: { id } });
    if (!bank) throw new NotFoundException('Bank sampah tidak ditemukan.');
    return bank;
  }

  async createBank(dto: CreateBankDto, ownerId: string) {
    const existing = await this.prisma.bank.findFirst({ where: { ownerId } });
    if (existing) {
      throw new ConflictException(
        'Setiap akun Pengepul hanya dapat memiliki 1 Bank Sampah. Gunakan akun lain untuk menambahkan Bank Sampah baru.',
      );
    }
    return this.prisma.bank.create({
      data: {
        name: dto.name.trim(),
        address: dto.address.trim(),
        hours: dto.hours.trim(),
        acceptedTypes: dto.acceptedTypes,
        description: dto.description.trim(),
        phone: dto.phone?.trim() || null,
        ownerId,
      },
    });
  }

  async deleteBank(id: string, ownerId: string) {
    const bank = await this.prisma.bank.findUnique({ where: { id } });
    if (!bank) throw new NotFoundException('Bank sampah tidak ditemukan.');
    if (bank.ownerId !== ownerId) {
      throw new ForbiddenException('Anda tidak memiliki izin menghapus bank sampah ini.');
    }
    await this.prisma.bank.delete({ where: { id } });
    return { deleted: true, id };
  }

  getDeposits() {
    return this.prisma.deposit.findMany({
      orderBy: { date: 'desc' },
      take: 100,
      select: {
        id: true,
        customerName: true,
        wasteType: true,
        weightKg: true,
        pricePerKg: true,
        totalValue: true,
        date: true,
        status: true,
        bankId: true,
        bankName: true,
        createdAt: true,
      },
    });
  }

  async getMyDeposits(ownerId: string) {
    const myBanks = await this.prisma.bank.findMany({
      where: { ownerId },
      select: { id: true },
    });
    if (myBanks.length === 0) return [];
    const bankIds = myBanks.map((b) => b.id);
    return this.prisma.deposit.findMany({
      where: { bankId: { in: bankIds } },
      orderBy: { date: 'desc' },
      take: 100,
      select: {
        id: true,
        customerName: true,
        wasteType: true,
        weightKg: true,
        pricePerKg: true,
        totalValue: true,
        date: true,
        status: true,
        bankId: true,
        bankName: true,
        createdAt: true,
      },
    });
  }

  async getUserDeposits(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { name: true },
    });
    if (!user?.name) return [];
    return this.prisma.deposit.findMany({
      where: {
        customerName: {
          equals: user.name.trim(),
          mode: 'insensitive',
        },
      },
      orderBy: { date: 'desc' },
      take: 100,
      select: {
        id: true,
        customerName: true,
        wasteType: true,
        weightKg: true,
        pricePerKg: true,
        totalValue: true,
        date: true,
        status: true,
        bankId: true,
        bankName: true,
        createdAt: true,
      },
    });
  }

  async createDeposit(dto: CreateDepositDto, ownerId: string) {
    const myBanks = await this.prisma.bank.findMany({
      where: { ownerId },
      orderBy: { createdAt: 'asc' },
    });
    if (myBanks.length === 0) {
      throw new BadRequestException(
        'Anda harus menambahkan Bank Sampah terlebih dahulu sebelum mencatat setoran.',
      );
    }

    let targetBank = myBanks[0];
    if (dto.bankId) {
      const owned = myBanks.find((b) => b.id === dto.bankId);
      if (!owned) {
        throw new ForbiddenException(
          'Anda hanya dapat mencatat setoran untuk Bank Sampah milik Anda sendiri.',
        );
      }
      targetBank = owned;
    } else if (myBanks.length > 1) {
      throw new BadRequestException('Pilih Bank Sampah milik Anda terlebih dahulu.');
    }

    return this.prisma.deposit.create({
      data: {
        customerName: dto.customerName.trim(),
        wasteType: dto.wasteType,
        weightKg: dto.weightKg,
        pricePerKg: dto.pricePerKg,
        date: dto.date ? new Date(dto.date) : new Date(),
        totalValue: Math.round(dto.weightKg * dto.pricePerKg),
        bankId: targetBank.id,
        bankName: targetBank.name,
        userId: ownerId,
      },
    });
  }

  getPickupRequests() {
    return this.prisma.pickupRequest.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  async getMyPickupRequests(ownerId: string) {
    const myBanks = await this.prisma.bank.findMany({
      where: { ownerId },
      select: { id: true },
    });
    if (myBanks.length === 0) return [];
    const bankIds = myBanks.map((b) => b.id);
    return this.prisma.pickupRequest.findMany({
      where: { bankId: { in: bankIds } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
  }

  getUserPickupRequests(userId: string) {
    return this.prisma.pickupRequest.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 50,
    });
  }

  async updatePickupStatus(
    id: string,
    dto: UpdatePickupStatusDto,
    ownerId: string,
  ) {
    const pickup = await this.prisma.pickupRequest.findUnique({ where: { id } });
    if (!pickup) {
      throw new NotFoundException('Permintaan penjemputan tidak ditemukan.');
    }
    if (!pickup.bankId) {
      throw new ForbiddenException(
        'Permintaan penjemputan ini tidak terhubung ke Bank Sampah Anda.',
      );
    }
    const bank = await this.prisma.bank.findUnique({
      where: { id: pickup.bankId },
      select: { ownerId: true },
    });
    if (!bank || bank.ownerId !== ownerId) {
      throw new ForbiddenException(
        'Anda hanya dapat mengonfirmasi penjemputan untuk Bank Sampah milik Anda sendiri.',
      );
    }
    return this.prisma.pickupRequest.update({
      where: { id },
      data: { status: dto.status },
    });
  }

  async createPickup(dto: CreatePickupDto, userId?: string) {
    let resolvedBankName = dto.bankName;
    if (dto.bankId) {
      const bank = await this.prisma.bank.findUnique({ where: { id: dto.bankId } });
      if (!bank) {
        throw new BadRequestException('Bank sampah tujuan tidak ditemukan.');
      }
      resolvedBankName = bank.name;
    }
    return this.prisma.pickupRequest.create({
      data: {
        ...dto,
        bankName: resolvedBankName,
        pickupDate: new Date(dto.pickupDate),
        userId,
      },
    });
  }
}
