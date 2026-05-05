import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'
import { CreateСategoryDto } from 'src/category/dto/create-category.dto'

@Injectable()
export class CategoryService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly store: StoreService
	) {}

	async getByStoreId(storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		const сategories = await this.prisma.category.findMany({
			where: {
				storeId
			}
		})
		if (сategories.length === 0) {
			throw new NotFoundException('Магазин не найден')
		}
		return сategories
	}

	async getById(сategoryId: string) {
		const сategory = await this.prisma.category.findUnique({
			where: {
				id: сategoryId
			}
		})
		if (!сategory) throw new NotFoundException('Категория не найдена')

		return сategory
	}

	async create(
		storeId: string,
		userId: string,
		{ title, description }: CreateСategoryDto
	) {
		await this.store.getById(userId, storeId)
		return await this.prisma.category.create({
			data: {
				title,
				description,
				storeId
			}
		})
	}

	async update(
		сategoryId: string,
		{ title, description }: CreateСategoryDto,
		storeId: string,
		userId: string
	) {
		await this.store.getById(userId, storeId)
		await this.getById(сategoryId)

		return await this.prisma.category.update({
			where: {
				id: сategoryId
			},
			data: {
				title,
				description
			}
		})
	}

	async delete(сategoryId: string, storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		await this.getById(сategoryId)

		return await this.prisma.category.delete({
			where: {
				id: сategoryId
			}
		})
	}
}
