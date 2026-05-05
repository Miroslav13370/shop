import {
	Injectable,
	InternalServerErrorException,
	UnauthorizedException
} from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'

import { AuthDto } from 'src/auth/dto/auth.dto'
import { hash } from 'argon2'

@Injectable()
export class UserService {
	constructor(private readonly prisma: PrismaService) {}

	async createUser({ email, name, password }: AuthDto) {
		const user = await this.prisma.user.create({
			data: {
				email,
				name,
				password: await hash(password)
			}
		})

		return user
	}

	async getById(id: string) {
		const user = await this.prisma.user.findUnique({
			where: {
				id
			},
			include: {
				stores: true,
				favorites: {
					include: {
						category: true
					}
				},
				orders: true
			}
		})
		if (!user) {
			throw new UnauthorizedException('Такого пользователя нет')
		}
		return user
	}

	async getByEmail(email: string) {
		const user = await this.prisma.user.findUnique({
			where: {
				email
			},
			include: {
				stores: true,
				favorites: true,
				orders: true
			}
		})
		return user
	}

	async toggleFavorites(productId: string, userId: string) {
		const user = await this.getById(userId)

		const favorites = user.favorites as {
			id: string
			createdAt: Date
			updatedAd: Date
			title: string
			description: string | null
			price: number
			images: string[]
			storeId: string | null
			categoryId: string | null
			colorId: string | null
		}[]

		const IsExists = favorites.some(product => product?.id === productId)

		await this.prisma.user.update({
			where: {
				id: user.id
			},
			data: {
				favorites: {
					[IsExists ? 'disconnect' : 'connect']: {
						id: productId
					}
				}
			}
		})
		return true
	}

	async createRefresh(id: string, refreshT: string) {
		const updateUser = await this.prisma.user.update({
			where: {
				id
			},
			data: {
				refresh: await hash(refreshT)
			},
			select: {
				id: true,
				name: true,
				picture: true,
				stores: true,
				favorites: true,
				orders: true
			}
		})
		if (!updateUser)
			throw new InternalServerErrorException('Failed to update refresh token')
		return updateUser
	}
}
