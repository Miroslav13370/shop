import { Injectable, NotFoundException } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { CreateReviewDto } from './dto/create-review.dto'

@Injectable()
export class ReviewService {
	constructor(private readonly prisma: PrismaService) {}

	async getByStoreId(storeId: string) {
		const reviews = await this.prisma.review.findMany({
			where: {
				storeId
			},
			include: {
				user: true
			}
		})
		return reviews
	}

	async getById(reviewId: string, userId: string) {
		const review = await this.prisma.review.findFirst({
			where: {
				id: reviewId,
				userId
			},
			include: {
				user: true
			}
		})
		if (!review)
			throw new NotFoundException(
				'Отзыв не найден или вы не явлетесь его владельцем'
			)

		return review
	}

	async create(
		dto: CreateReviewDto,
		userId: string,
		storeId: string,
		productId: string
	) {
		const product = await this.prisma.product.findFirst({
			where: {
				id: productId,
				storeId
			}
		})
		if (!product) throw new NotFoundException('Товар не найден в этом магазине')
		const review = await this.prisma.review.create({
			data: {
				...dto,
				user: { connect: { id: userId } },
				product: { connect: { id: productId } },
				store: { connect: { id: storeId } }
			},
			include: {
				user: true
			}
		})
		return review
	}

	async delete(userId: string, reviewId: string) {
		await this.getById(reviewId, userId)

		return await this.prisma.review.delete({
			where: {
				id: reviewId
			},
			include: {
				user: true
			}
		})
	}
}
