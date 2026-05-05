import { IsNotEmpty, IsString } from 'class-validator'
import { CreateStoreDto } from './create-store.dto'

export class UpdateStoreDto extends CreateStoreDto {
	@IsNotEmpty({ message: 'Описание не должно быть пустым' })
	@IsString({ message: 'Описание должно быть строкой' })
	description: string
}
