import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { PrismaService } from '../prisma/prisma.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';

@Injectable()
export class AuthService {
  constructor(private prisma: PrismaService, private jwt: JwtService) {}

  async register(dto: RegisterDto) {
    const email = dto.email.toLowerCase().trim();
    if (await this.prisma.user.findUnique({ where: { email } })) {
      throw new ConflictException('Email sudah terdaftar.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 12);
    const role = dto.role || 'member';
    const user = await this.prisma.user.create({
      data: { name: dto.name.trim(), email, passwordHash, role },
    });
    return this.issue(user);
  }

  async login(dto: LoginDto) {
    const user = await this.prisma.user.findUnique({
      where: { email: dto.email.toLowerCase().trim() },
    });
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) {
      throw new UnauthorizedException('Email atau password salah.');
    }
    if (dto.role && user.role !== dto.role) {
      const actualRole = user.role === 'pengepul' ? 'Pengepul' : 'Pengguna';
      throw new UnauthorizedException(
        `Akun ini terdaftar sebagai ${actualRole}. Silakan pilih peran ${actualRole} untuk masuk.`,
      );
    }
    return this.issue(user);
  }

  private async issue(user: { id: string; name: string; email: string; role: string }) {
    const accessToken = await this.jwt.signAsync({
      sub: user.id,
      email: user.email,
      role: user.role,
    });
    return {
      accessToken,
      user: { id: user.id, name: user.name, email: user.email, role: user.role },
    };
  }
}
