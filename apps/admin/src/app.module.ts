import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { AuthController } from './auth/auth.controller';
import { AuthService } from './auth/auth.service';
import { AdminGuard } from './auth/auth.guard';
import { StoreService } from './store.service';
import { UiController } from './ui.controller';

@Module({
  controllers: [AuthController, AdminController, UiController],
  providers: [AuthService, AdminGuard, StoreService]
})
export class AppModule {}
