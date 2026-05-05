import { Module } from '@nestjs/common'
import { ColorService } from './color.service'
import { ColorController } from './color.controller'
import { StoreService } from 'src/store/store.service'

@Module({
	controllers: [ColorController],
	providers: [ColorService, StoreService]
})
export class ColorModule {}
