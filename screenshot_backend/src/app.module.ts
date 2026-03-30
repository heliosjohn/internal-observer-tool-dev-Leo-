import { Module } from "@nestjs/common";
import { ServeStaticModule } from "@nestjs/serve-static";
import { join } from "path";

import { AuthModule } from "./modules/auth/auth.module";
import { UsersModule } from "./modules/users/users.module";
import { ImagesModule } from "./modules/images/images.module";
import { PersonalRequestsModule } from "./modules/personal-requests/personal-requests.module";
import { TransactionRequestsModule } from "./modules/transaction-requests/transaction-requests.module";
import { FinanceModule } from "./modules/finance/finance.module";
import { BadgesModule } from "./modules/badges/badges.module";

import { PrismaModule } from "./infrastructure/prisma/prisma.module";
import { CryptoModule } from "./infrastructure/crypto/crypto.module";
import { RealtimeModule } from "./infrastructure/realtime/realtime.module";

@Module({
  imports: [
    ServeStaticModule.forRoot({
      rootPath: join(__dirname, "..", "upload"),
      serveRoot: "/upload/",
    }),
    PrismaModule,
    CryptoModule,
    RealtimeModule,
    AuthModule,
    UsersModule,
    ImagesModule,
    PersonalRequestsModule,
    TransactionRequestsModule,
    FinanceModule,
    BadgesModule,
  ],
})
export class AppModule {}
