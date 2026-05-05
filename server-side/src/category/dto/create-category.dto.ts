import { IsNotEmpty, IsString } from 'class-validator'

export class CreateСategoryDto {
	@IsNotEmpty({ message: 'title обязательно' })
	@IsString({ message: 'title должно быть строкой' })
	title: string

	@IsNotEmpty({ message: 'description обязательно' })
	@IsString({ message: 'description должно быть строкой' })
	description: string
}
