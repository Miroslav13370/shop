import {
	Body,
	Controller,
	Get,
	Post,
	Req,
	Res,
	UseGuards
} from '@nestjs/common'
import { AuthService } from './auth.service'
import { AuthDto } from './dto/auth.dto'
import type { Request, Response } from 'express'
import { AuthGuard } from '@nestjs/passport'
import { IUser } from './interfaces/user.interface'
import { ConfigService } from '@nestjs/config'

@Controller('auth')
export class AuthController {
	constructor(
		private readonly authService: AuthService,
		private readonly config: ConfigService
	) {}

	@Post('login')
	async login(@Body() dto: AuthDto, @Res({ passthrough: true }) res: Response) {
		const loginData = await this.authService.login(dto)

		this.authService.addRefreshTokenToCookie(res, loginData.refreshToken)

		return { ...loginData }
	}

	@Post('register')
	async register(
		@Body() dto: AuthDto,
		@Res({ passthrough: true }) res: Response
	) {
		const registerData = await this.authService.register(dto)

		this.authService.addRefreshTokenToCookie(res, registerData.refreshToken)

		return { ...registerData }
	}
	@UseGuards(AuthGuard('jwt-refresh'))
	@Post('login/access-token')
	async refreshToken(@Req() req: Request) {
		const user = req.user as IUser
		const { accessToken } = await this.authService.signTokens({
			id: user.id
		})

		return { accessToken, user }
	}

	@Post('logout')
	logOut(@Res({ passthrough: true }) res: Response) {
		this.authService.removeRefreshTokenToCookie(res)
		return { message: 'Успешный выход из системы' }
	}

	@Get('google')
	@UseGuards(AuthGuard('google'))
	async googleAuth() {}

	@Get('google/callback')
	@UseGuards(AuthGuard('google'))
	async googleAuthCallBack(
		@Req() req,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, accessToken } =
			// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
			await this.authService.validateOAuthLogin(req)

		this.authService.addRefreshTokenToCookie(res, refreshToken)

		return res.redirect(
			`${this.config.getOrThrow('CLIENT_URL')}/dashboard?accessToken=${accessToken}`
		)
	}

	@Get('yandex')
	@UseGuards(AuthGuard('yandex'))
	async yandexAuth() {}

	@Get('yandex/callback')
	@UseGuards(AuthGuard('yandex'))
	async yandexAuthCallBack(
		@Req() req,
		@Res({ passthrough: true }) res: Response
	) {
		const { refreshToken, accessToken } =
			// eslint-disable-next-line @typescript-eslint/no-unsafe-argument
			await this.authService.validateOAuthLogin(req)

		this.authService.addRefreshTokenToCookie(res, refreshToken)

		return res.redirect(
			`${this.config.getOrThrow('CLIENT_URL')}/dashboard?accessToken=${accessToken}`
		)
	}
}
