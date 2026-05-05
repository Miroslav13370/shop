import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import dayjs from 'dayjs'
import 'dayjs/locale/ru'
import { StoreService } from 'src/store/store.service'

dayjs.locale('ru')

@Injectable()
export class StatisticsService {
	constructor(
		private prisma: PrismaService,
		private readonly store: StoreService
	) {}

	async getMainStatistics(storeId: string, userId: string) {
		const totalRevenue = await this.calculateTotalRevenue(storeId)
		const productsCount = await this.countProducts(storeId)
		const categoriesCount = await this.countCategories(storeId)
		const averageRating = await this.calculateAverageRating(storeId)

		await this.store.getById(userId, storeId)
		return [
			{ id: 1, name: 'Выручка', value: totalRevenue },
			{ id: 2, name: 'Товары', value: productsCount },
			{ id: 3, name: 'Категории', value: categoriesCount },
			{ id: 4, name: 'Средний рейтинг', value: averageRating || 0 }
		]
	}

	async getMiddleStatistics(storeId: string, userId: string) {
		await this.store.getById(userId, storeId)
		const [monthlySales, lastUsers] = await Promise.all([
			this.calculateLastThreeDaysSales(storeId),
			this.getLastUsers(storeId)
		])

		return { monthlySales, lastUsers }
	}

	private async calculateLastThreeDaysSales(storeId: string) {
		const today = dayjs().endOf('day')
		const threeDaysAgo = dayjs().subtract(2, 'day').startOf('day')

		const orderItems = await this.prisma.orderItem.findMany({
			where: {
				storeId,
				order: {
					createdAt: {
						gte: threeDaysAgo.toDate(),
						lte: today.toDate()
					}
				}
			},
			select: {
				price: true,
				quantity: true,
				order: {
					select: {
						createdAt: true
					}
				}
			}
		})

		const groupedByDay: Record<string, number> = {}

		for (let i = 0; i < 3; i++) {
			const dateKey = dayjs().subtract(i, 'day').format('YYYY-MM-DD')
			groupedByDay[dateKey] = 0
		}

		for (const item of orderItems) {
			const dateKey = dayjs(item.order.createdAt).format('YYYY-MM-DD')
			groupedByDay[dateKey] += item.price * item.quantity
		}

		return Object.entries(groupedByDay)
			.sort(([a], [b]) => dayjs(a).valueOf() - dayjs(b).valueOf())
			.map(([date, value]) => ({
				date: dayjs(date).format('DD MMM'),
				value
			}))
	}

	private async getLastUsers(storeId: string) {
		const orders = await this.prisma.order.findMany({
			where: {
				items: {
					some: {
						storeId
					}
				}
			},
			select: {
				id: true,
				createdAt: true,
				items: {
					where: {
						storeId
					},
					select: {
						price: true,
						quantity: true
					}
				},
				user: {
					select: {
						id: true,
						name: true,
						email: true,
						picture: true
					}
				}
			},
			orderBy: {
				createdAt: 'desc'
			}
		})

		const uniqueUsers = new Map<
			string,
			{
				id: string
				name: string
				email: string
				picture: string
				total: number
			}
		>()

		for (const order of orders) {
			if (!order.user) continue

			if (!uniqueUsers.has(order.user.id)) {
				const total = order.items.reduce((sum, item) => {
					return sum + item.price * item.quantity
				}, 0)

				uniqueUsers.set(order.user.id, {
					id: order.user.id,
					name: order.user.name,
					email: order.user.email,
					picture: order.user.picture,
					total
				})
			}

			if (uniqueUsers.size === 5) break
		}

		return Array.from(uniqueUsers.values())
	}

	private async calculateTotalRevenue(storeId: string) {
		const orderItems = await this.prisma.orderItem.findMany({
			where: { storeId },
			select: {
				price: true,
				quantity: true
			}
		})

		return orderItems.reduce((sum, item) => {
			return sum + item.price * item.quantity
		}, 0)
	}

	private async countProducts(storeId: string) {
		return this.prisma.product.count({
			where: { storeId }
		})
	}

	private async countCategories(storeId: string) {
		return this.prisma.category.count({
			where: { storeId }
		})
	}

	private async calculateAverageRating(storeId: string) {
		const result = await this.prisma.review.aggregate({
			where: {
				product: {
					storeId
				}
			},
			_avg: {
				rating: true
			}
		})

		return result._avg.rating ?? 0
	}
}
