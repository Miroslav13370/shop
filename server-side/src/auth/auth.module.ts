import { Module } from '@nestjs/common'
import { AuthService } from './auth.service'
import { AuthController } from './auth.controller'
import { UserModule } from 'src/user/user.module'
import { ConfigModule } from '@nestjs/config'
import { JwtModule } from '@nestjs/jwt'
import { AccessStrategy } from './strategy/acces.strategy'
import { GoogleStrategy } from './strategy/google.strategy'
import { YandexStrategy } from './strategy/yandex.strategy'
import { RefreshStrategy } from './strategy/refresh.strategy'

@Module({
	imports: [
		UserModule,
		ConfigModule,
		JwtModule.registerAsync({
			imports: [ConfigModule],
			useFactory: () => ({})
		})
	],
	controllers: [AuthController],
	providers: [
		AuthService,
		AccessStrategy,
		GoogleStrategy,
		YandexStrategy,
		RefreshStrategy
	]
})
export class AuthModule {}
