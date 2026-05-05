import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { ExtractJwt, Strategy } from 'passport-jwt'

import { UserService } from 'src/user/user.service'

@Injectable()
export class AccessStrategy extends PassportStrategy(Strategy, 'jwt-access') {
	constructor(
		private readonly configService: ConfigService,
		private readonly userService: UserService
	) {
		super({
			jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
			secretOrKey: configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
			ignoreExpiration: false
		})
	}

	async validate(payload: { id: string }) {
		return this.userService.getById(payload.id)
	}
}
