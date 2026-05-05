import {
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	ValidateNested
} from 'class-validator'
import { EnumOrderStatus } from 'generated/prisma/enums'
import { Type } from 'class-transformer'

export class OrderDto {
	@IsOptional()
	@IsEnum(EnumOrderStatus, { message: 'Статус заказа обязателен' })
	status: EnumOrderStatus

	@IsArray({ message: 'В заказе нет ни одного товара ' })
	@ValidateNested({ each: true })
	@Type(() => OrderItemDto)
	items: OrderItemDto[]
}

export class OrderItemDto {
	@IsNotEmpty({ message: 'quantity должно быть заполнено' })
	@IsNumber({}, { message: 'Количество должно быть числом' })
	quantity: number

	@IsNotEmpty({ message: 'price должно быть заполнено' })
	@IsNumber({}, { message: 'Цена должно быть числом' })
	price: number

	@IsNotEmpty({ message: 'productId должно быть заполнено' })
	@IsString({
		message: 'ID продукта должна быть строкой'
	})
	productId: string

	@IsNotEmpty({ message: 'storeId должно быть заполнено' })
	@IsString({
		message: 'ID магазина должна быть строкой'
	})
	storeId: string
}
