import {
  Controller,
  Get,
  Patch,
  Delete,
  Body,
  UseGuards,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';
import { ApiBearerAuth, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { JwtUser } from '../common/types/jwt-user.interface';
import * as bcrypt from 'bcryptjs';

@ApiTags('Users')
@ApiBearerAuth('access-token')
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private users: UsersService) {}

  /** Profilo dell’utente loggato */
  @Get('me')
  me(@CurrentUser() user: JwtUser) {
    return this.users.findById(user.userId);
  }

  @Patch('me')
  async update(@CurrentUser() user: JwtUser, @Body() dto: UpdateUserDto) {
    if (dto.password) dto.password = await bcrypt.hash(dto.password, 10);
    return this.users.update(user.userId, dto);
  }

  /** Cancella account */
  @Delete('me')
  remove(@CurrentUser() user: JwtUser) {
    return this.users.remove(user.userId);
  }
}
