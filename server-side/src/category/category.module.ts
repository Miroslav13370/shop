import { Module } from '@nestjs/common'
import { CategoryService } from './category.service'
import { CategoryController } from './category.controller'
import { StoreService } from 'src/store/store.service'

@Module({
	controllers: [CategoryController],
	providers: [CategoryService, StoreService]
})
export class CategoryModule {}
