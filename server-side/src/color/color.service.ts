import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateColorDto } from './dto/create-color.dto'
import { StoreService } from 'src/store/store.service'

@Injectable()
export class ColorService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly store: StoreService
	) {}

	async getByStoreId(storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		const colors = await this.prisma.color.findMany({
			where: {
				storeId
			}
		})
		if (!colors) {
			throw new NotFoundException('Магазин не найден')
		}
		return colors
	}

	async getById(colorId: string, storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		const color = await this.prisma.color.findFirst({
			where: {
				id: colorId,
				storeId: storeId
			}
		})
		if (!color) throw new NotFoundException('Цвет не найден')

		return color
	}

	async create(
		storeId: string,
		userId: string,
		{ name, value }: CreateColorDto
	) {
		await this.store.getById(userId, storeId)
		return await this.prisma.color.create({
			data: {
				name,
				value,
				storeId
			}
		})
	}

	async update(
		colorId: string,
		{ name, value }: CreateColorDto,
		storeId: string,
		userId: string
	) {
		await this.getById(colorId, storeId, userId)

		return await this.prisma.color.update({
			where: {
				id: colorId
			},
			data: {
				name,
				value
			}
		})
	}

	async delete(colorId: string, storeId: string, userId: string) {
		await this.getById(colorId, storeId, userId)

		return await this.prisma.color.delete({
			where: {
				id: colorId
			}
		})
	}
}
