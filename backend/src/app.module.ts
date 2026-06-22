import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { HealthModule } from './health/health.module';
import { DentistsModule } from './dentists/dentists.module';
import { OrdersModule } from './orders/orders.module';
import { ProductionModule } from './production/production.module';
import { MaterialsModule } from './materials/materials.module';
import { InvoicesModule } from './invoices/invoices.module';
import { DashboardModule } from './dashboard/dashboard.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    HealthModule,
    DentistsModule,
    OrdersModule,
    ProductionModule,
    MaterialsModule,
    InvoicesModule,
    DashboardModule,
  ],
})
export class AppModule {}
