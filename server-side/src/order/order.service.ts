import { Injectable } from '@nestjs/common'
import { PrismaService } from 'src/prisma/prisma.service'
import { ICapturePayment, YooCheckout } from '@a2seven/yoo-checkout'
import { OrderDto } from './dto/order.dto'
import { ConfigService } from '@nestjs/config'
import { PaymentStatusDto } from './dto/payment-status.dto'
import { EnumOrderStatus } from 'generated/prisma/enums'

@Injectable()
export class OrderService {
	private checkout: YooCheckout
	constructor(
		private readonly prisma: PrismaService,
		private readonly config: ConfigService
	) {
		const shopId = this.config.getOrThrow<string>('YOOKASSA_SHOP_ID')
		const secretKey = this.config.getOrThrow<string>('YOOKASSA_SECRET_KEY')

		this.checkout = new YooCheckout({ shopId, secretKey })
	}

	async createPayment(dto: OrderDto, userId: string) {
		const total = dto.items.reduce((acc, item) => {
			return acc + item.price * item.quantity
		}, 0)

		const order = await this.prisma.order.create({
			data: {
				status: dto.status,
				items: {
					create: dto.items.map(item => ({
						quantity: item.quantity,
						price: item.price,
						productId: item.productId,
						storeId: item.storeId
					}))
				},
				userId,
				total
			}
		})

		const payment = await this.checkout.createPayment({
			amount: {
				value: total.toFixed(2),
				currency: 'RUB'
			},
			payment_method_data: {
				type: 'bank_card'
			},
			confirmation: {
				type: 'redirect',
				return_url: `${this.config.getOrThrow('CLIENT_URL')}/thanks`
			},
			description: `Оплата заказа в магазине Shop. ID платежа #${order.id}`,
			metadata: { orderId: order.id }
		})

		return payment
	}

	async updateStatus(dtoo: any) {
		const dto = dtoo as PaymentStatusDto
		if (dto.event === 'payment.waiting_for_capture') {
			const capturePayment: ICapturePayment = {
				amount: {
					value: dto.object.amount.value,
					currency: dto.object.amount.currency
				}
			}
			return this.checkout.capturePayment(dto.object.id, capturePayment)
		}

		if (dto.event === 'payment.succeeded') {
			const orderId = dto.object.metadata.orderId

			await this.prisma.order.update({
				where: {
					id: orderId
				},
				data: {
					status: EnumOrderStatus.PAYED
				}
			})
			return true
		}
		return true
	}
}
