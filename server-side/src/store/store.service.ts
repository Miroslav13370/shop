import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateStoreDto } from './dto/create-store.dto'
import { UpdateStoreDto } from './dto/update-store.dto'

@Injectable()
export class StoreService {
	constructor(private readonly prisma: PrismaService) {}

	async getStoreByOwner(userId: string) {
		return this.prisma.store.findMany({
			where: {
				userId
			}
		})
	}

	async getById(userId: string, storeId: string) {
		const store = await this.prisma.store.findFirst({
			where: {
				id: storeId,
				userId
			},
			include: {
				colors: true,
				category: true
			}
		})

		if (!store) throw new NotFoundException('Магазин не найден')

		return store
	}

	async create(userId: string, { title }: CreateStoreDto) {
		return await this.prisma.store.create({
			data: {
				title,
				userId
			}
		})
	}

	async update(
		storeId: string,
		userId: string,
		{ title, description }: UpdateStoreDto
	) {
		await this.getById(userId, storeId)

		return await this.prisma.store.update({
			where: {
				id: storeId
			},
			data: {
				title,
				userId,
				description
			}
		})
	}

	async delete(storeId: string, userId: string) {
		await this.getById(userId, storeId)

		return await this.prisma.store.delete({
			where: {
				id: storeId
			}
		})
	}

	async getAll() {
		return await this.prisma.store.findMany()
	}
}
