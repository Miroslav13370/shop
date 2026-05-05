import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'

import { PassportStrategy } from '@nestjs/passport'
import { Request } from 'express'
import { ExtractJwt, Strategy } from 'passport-jwt'
import { UserService } from 'src/user/user.service'

@Injectable()
export class RefreshStrategy extends PassportStrategy(Strategy, 'jwt-refresh') {
	constructor(
		private readonly configService: ConfigService,
		private readonly userService: UserService
	) {
		super({
			jwtFromRequest: ExtractJwt.fromExtractors([
				(req: Request): string | null => {
					const token = req.cookies?.refreshToken as unknown
					return typeof token === 'string' ? token : null
				}
			]),
			secretOrKey: configService.getOrThrow('JWT_REFRESH_SECRET'),
			passReqToCallback: true
		})
	}

	async validate(req: Request, { id }: { id: string }) {
		const user = await this.userService.getById(id)

		return { ...user }
	}
}
