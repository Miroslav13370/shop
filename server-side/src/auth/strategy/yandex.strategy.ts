import { Injectable } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { PassportStrategy } from '@nestjs/passport'
import { Profile, Strategy } from 'passport-yandex'

@Injectable()
export class YandexStrategy extends PassportStrategy(Strategy, 'yandex') {
	constructor(private configService: ConfigService) {
		super({
			clientID: configService.getOrThrow('YANDEX_CLIENT_ID'),
			clientSecret: configService.getOrThrow('YANDEX_CLIENT_SECRET'),
			callbackURL:
				configService.getOrThrow('SERVER_URL') + '/api/auth/yandex/callback'
		})
	}

	validate(
		_accessToken: string,
		_refreshToken: string,
		profile: Profile,
		done: (error: any, user?: any) => void
	) {
		const email = profile.emails?.[0]?.value
		if (!email) {
			throw new Error('Yandex account has no email')
		}

		const picture = profile.photos?.[0]?.value ?? null

		const user = {
			email,
			name: profile.username ?? '',
			picture
		}

		done(null, user)
	}
}
