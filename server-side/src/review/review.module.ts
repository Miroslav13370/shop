import { Module } from '@nestjs/common'
import { ReviewService } from './review.service'
import { ReviewController } from './review.controller'
import { ProductModule } from 'src/product/product.module'
import { StoreModule } from 'src/store/store.module'

@Module({
	imports: [ProductModule, StoreModule],
	controllers: [ReviewController],
	providers: [ReviewService]
})
export class ReviewModule {}
