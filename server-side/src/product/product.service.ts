import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { StoreService } from 'src/store/store.service'
import { CreateProductDto } from './dto/create-product.dto'
import { FileService } from 'src/file/file.service'

@Injectable()
export class ProductService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly store: StoreService,
		private readonly file: FileService
	) {}

	async getAll(searchTerm?: string) {
		if (searchTerm) return await this.getSearchTermFilter(searchTerm)

		const products = await this.prisma.product.findMany({
			orderBy: {
				createdAt: 'desc'
			},
			include: {
				category: true
			}
		})

		return products
	}

	private async getSearchTermFilter(searchTerm: string) {
		return this.prisma.product.findMany({
			where: {
				OR: [
					{
						title: {
							contains: searchTerm,
							mode: 'insensitive'
						}
					},
					{
						description: {
							contains: searchTerm,
							mode: 'insensitive'
						}
					}
				]
			},
			orderBy: {
				createdAt: 'desc'
			},
			include: {
				category: true,
				color: true
			}
		})
	}

	async getByStoreId(storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		const products = await this.prisma.product.findMany({
			where: {
				storeId
			},
			include: {
				category: true,
				color: true,
				store: true
			}
		})
		return products
	}

	async getById(productId: string) {
		const product = await this.prisma.product.findUnique({
			where: {
				id: productId
			},
			include: {
				category: true,
				reviews: {
					include: {
						user: true
					}
				},
				color: true
			}
		})
		if (!product) throw new NotFoundException('Товар не найден')

		return product
	}

	async getByCategoryId(categoryId: string) {
		const products = await this.prisma.product.findMany({
			where: {
				categoryId
			},
			include: {
				category: true
			}
		})

		return products
	}

	async getMostPopular() {
		const mostPopularProducts = await this.prisma.orderItem.groupBy({
			by: ['productId'],
			_count: {
				id: true
			},
			orderBy: {
				_count: {
					id: 'desc'
				}
			}
		})
		const popularId = mostPopularProducts
			.map(product => product.productId)
			.filter((id): id is string => typeof id === 'string')

		const products = await this.prisma.product.findMany({
			where: {
				id: {
					in: popularId
				}
			},
			include: {
				category: true
			}
		})
		const filteredProduct = popularId
			.map(productId => products.find(product => product.id === productId))
			.filter(Boolean)

		return filteredProduct
	}

	async getSimilar(productId: string) {
		const currentProduct = await this.getById(productId)

		const products = await this.prisma.product.findMany({
			where: {
				category: {
					title: currentProduct.category?.title
				},
				NOT: {
					id: currentProduct.id
				}
			},
			orderBy: {
				createdAt: 'desc'
			},
			include: {
				category: true
			}
		})
		return products
	}

	async create(
		storeId: string,
		userId: string,
		{ title, description, price, images, categoryId, colorId }: CreateProductDto
	) {
		await this.store.getById(userId, storeId)
		return await this.prisma.product.create({
			data: {
				title,
				description,
				price,
				images,
				categoryId,
				colorId,
				storeId
			}
		})
	}

	async update(
		productId: string,
		storeId: string,
		userId: string,
		dto: CreateProductDto
	) {
		await this.store.getById(userId, storeId)

		const product = await this.prisma.product.findFirst({
			where: {
				id: productId,
				storeId
			},
			select: {
				id: true
			}
		})

		if (!product) {
			throw new NotFoundException('Товар не найден в этом магазине')
		}

		return this.prisma.product.update({
			where: {
				id: productId
			},
			data: dto
		})
	}

	async delete(productId: string, storeId: string, userId: string) {
		await this.store.getById(userId, storeId)

		const product = await this.prisma.product.findFirst({
			where: { id: productId, storeId },
			select: { id: true }
		})

		if (!product) {
			throw new NotFoundException('Товар не найден в этом магазине')
		}

		return this.prisma.product.delete({
			where: { id: productId }
		})
	}

	async deleImage(
		productId: string,
		storeId: string,
		userId: string,
		imageId: string
	) {
		await this.store.getById(userId, storeId)

		const product = await this.prisma.product.findFirst({
			where: { id: productId, storeId },
			select: { id: true, images: true }
		})

		if (!product) {
			throw new NotFoundException('Товар не найден в этом магазине')
		}
		const imageToDelete = product.images.find(
			image => image.split('/').pop() === imageId
		)

		if (!imageToDelete) {
			throw new NotFoundException('Изображение не найдено')
		}

		await this.file.deleteFile(imageId)

		return this.prisma.product.update({
			where: { id: productId },
			data: {
				images: {
					set: product.images.filter(
						image => image.split('/uploads/products/')[1] !== imageId
					)
				}
			}
		})
	}
}
