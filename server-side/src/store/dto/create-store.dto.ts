import { IsNotEmpty, IsString } from 'class-validator'

export class CreateStoreDto {
	@IsNotEmpty({ message: 'Название не должно быть пустым' })
	@IsString({ message: 'Название должно быть строкой' })
	title: string
}
