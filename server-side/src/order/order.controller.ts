import {
	Body,
	Controller,
	HttpCode,
	Post,
	Req,
	UseGuards,
	UsePipes,
	ValidationPipe
} from '@nestjs/common'
import { OrderService } from './order.service'
import { AuthGuard } from '@nestjs/passport'
import { OrderDto } from './dto/order.dto'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'

@Controller('orders')
export class OrderController {
	constructor(private readonly orderService: OrderService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Post('place')
	async checkout(@Body() dto: OrderDto, @Req() req: Request) {
		const { id } = req.user as IUser
		return this.orderService.createPayment(dto, id)
	}

	@Post('status')
	@HttpCode(200)
	@UsePipes(
		new ValidationPipe({
			transform: false,
			whitelist: false, // 🔥 важно
			forbidNonWhitelisted: false // 🔥 важно
		})
	)
	async updateStatus(@Body() dto: any) {
		console.log('YOOKASSA WEBHOOK BODY:', dto)
		return this.orderService.updateStatus(dto)
	}
}
