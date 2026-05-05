import { IsNotEmpty, IsString } from 'class-validator'

export class removeFileDto {
	@IsNotEmpty({ message: 'fileName должен быть не пустым' })
	@IsString({ message: 'fileName должен быть строкой' })
	fileName: string
}
