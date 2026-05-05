import {
	ArrayMinSize,
	IsArray,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString
} from 'class-validator'

export class CreateProductDto {
	@IsString({
		message: 'Название должно быть строкой'
	})
	@IsNotEmpty({ message: 'Название не может быть пустым' })
	title: string

	@IsOptional()
	@IsString({
		message: 'Описание должно быть строкой обязательно'
	})
	@IsNotEmpty({
		message: 'Описание должно быть'
	})
	description?: string

	@IsNumber({}, { message: 'Цена должна быть числом' })
	@IsNotEmpty({ message: 'Цена не может быть пустой' })
	price: number

	@IsArray()
	@IsString({
		message: 'Путь к картинке должен быть строкой',
		each: true
	})
	@ArrayMinSize(1, { message: 'Должна быть хотя бы одна картинка' })
	@IsNotEmpty({ message: 'Путь к картинке не может быть пустым', each: true })
	images: string[]

	@IsString({
		message: 'ID категории должен быть строкой'
	})
	@IsNotEmpty({
		message: 'ID категории не должен быть пустым'
	})
	categoryId: string

	@IsString({
		message: 'ID цвета должен быть строкой'
	})
	@IsNotEmpty({
		message: 'ID цвета не должен быть пустым'
	})
	colorId: string
}
