import { Module } from '@nestjs/common'
import { ProductService } from './product.service'
import { ProductController } from './product.controller'
import { StoreService } from 'src/store/store.service'
import { FileModule } from 'src/file/file.module'

@Module({
	controllers: [ProductController],
	providers: [ProductService, StoreService],
	exports: [ProductService],
	imports: [FileModule]
})
export class ProductModule {}
