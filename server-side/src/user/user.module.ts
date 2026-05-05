import { Module } from '@nestjs/common'
import { UserService } from './user.service'
import { UserController } from './user.controller'
import { AccessStrategy } from 'src/auth/strategy/acces.strategy'

@Module({
	controllers: [UserController],
	providers: [UserService, AccessStrategy],
	exports: [UserService]
})
export class UserModule {}
