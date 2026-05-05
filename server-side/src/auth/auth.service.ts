import { ConfigService } from '@nestjs/config'
import {
	BadRequestException,
	Injectable,
	NotFoundException,
	UnauthorizedException
} from '@nestjs/common'
import { JwtService } from '@nestjs/jwt'
import { PrismaService } from 'src/prisma/prisma.service'
import { UserService } from 'src/user/user.service'
import { IJwtPayload } from './interfaces/jwt.interfaces'
import { AuthDto } from './dto/auth.dto'
import { verify } from 'argon2'
import { Response } from 'express'

@Injectable()
export class AuthService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly userService: UserService,
		private jwt: JwtService,
		private readonly config: ConfigService
	) {}

	async signTokens(payload: IJwtPayload) {
		const accessToken = await this.jwt.signAsync(payload, {
			secret: this.config.getOrThrow('JWT_ACCESS_SECRET'),
			expiresIn: this.config.getOrThrow('JWT_ACCESS_SECRET_TTL')
		})

		const refreshToken = await this.jwt.signAsync(payload, {
			secret: this.config.getOrThrow('JWT_REFRESH_SECRET'),
			expiresIn: this.config.getOrThrow('JWT_REFRESH_TTL')
		})

		return { accessToken, refreshToken }
	}

	async validateOAuthLogin(req: {
		user: {
			email: string
			name: string
			picture: string
		}
	}) {
		let user = await this.userService.getByEmail(req.user?.email)

		if (!user) {
			user = await this.prisma.user.create({
				data: {
					email: req.user?.email,
					name: req.user?.name,
					picture: req.user?.picture
				},
				include: {
					stores: true,
					favorites: true,
					orders: true
				}
			})
		}

		const tokens = await this.signTokens({ id: user.id })

		const userRefresh = await this.userService.createRefresh(
			user.id,
			tokens.refreshToken
		)

		return { user: userRefresh, ...tokens }
	}

	async register(dto: AuthDto) {
		const oldUser = await this.userService.getByEmail(dto.email)

		if (oldUser) throw new BadRequestException('Пользователь уже существует')

		const createUser = await this.userService.createUser(dto)
		const tokens = await this.signTokens({ id: createUser.id })

		const user = await this.userService.createRefresh(
			createUser.id,
			tokens.refreshToken
		)

		return { user, ...tokens }
	}

	async login(dto: AuthDto) {
		const verifyUser = await this.validateUser(dto)

		if (!verifyUser.password) {
			throw new UnauthorizedException('Неверный логин или пароль')
		}

		if (verifyUser.password) {
			const verifyPass = await verify(verifyUser.password, dto.password)
			if (!verifyPass)
				throw new UnauthorizedException('Неверный логин или пароль')
		}

		const tokens = await this.signTokens({ id: verifyUser.id })

		const user = await this.userService.createRefresh(
			verifyUser.id,
			tokens.refreshToken
		)

		return { user, ...tokens }
	}

	private async validateUser({ email }: AuthDto) {
		const user = await this.prisma.user.findUnique({
			where: {
				email
			}
		})

		if (!user) throw new NotFoundException('пользователь не найден')

		return user
	}

	async refresh(dto: AuthDto, refreshT: string) {
		const verifyUser = await this.validateUser(dto)
		if (!verifyUser?.refresh) {
			throw new UnauthorizedException('Invalid refresh token')
		}
		const ok = await verify(verifyUser.refresh, refreshT)

		if (!ok) throw new UnauthorizedException('Invalid refresh token')

		const tokens = await this.signTokens({ id: verifyUser.id })

		const user = await this.userService.createRefresh(
			verifyUser.id,
			tokens.refreshToken
		)

		return { user, ...tokens }
	}

	addRefreshTokenToCookie(res: Response, refreshToken: string) {
		const expiresIn = new Date()
		const ttlDays = Number(
			this.config.getOrThrow<string>('JWT_REFRESH_TTL_DAYS')
		)
		expiresIn.setDate(expiresIn.getDate() + ttlDays)

		res.cookie('refreshToken', refreshToken, {
			httpOnly: true,
			domain: this.config.getOrThrow('SERVER_DOMAIN'),
			expires: expiresIn,
			secure: true,
			sameSite: 'none'
		})
	}

	removeRefreshTokenToCookie(res: Response) {
		res.cookie('refreshToken', '', {
			httpOnly: true,
			domain: this.config.getOrThrow('SERVER_DOMAIN'),
			expires: new Date(0),
			secure: true,
			sameSite: 'none'
		})
	}
}
