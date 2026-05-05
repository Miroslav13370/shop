import { IsNotEmpty, IsString } from 'class-validator'

export class CreateColorDto {
	@IsNotEmpty({ message: 'Имя обязательно' })
	@IsString({ message: 'Имя должно быть строкой' })
	name: string

	@IsNotEmpty({ message: 'value обязательно' })
	@IsString({ message: 'value должно быть строкой' })
	value: string
}
