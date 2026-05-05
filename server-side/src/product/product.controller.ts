import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Put,
	Query,
	Req,
	UseGuards
} from '@nestjs/common'
import { ProductService } from './product.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'
import { CreateProductDto } from './dto/create-product.dto'

@Controller('product')
export class ProductController {
	constructor(private readonly productService: ProductService) {}

	@Get()
	getAll(@Query('searchTerm') searchTerm?: string) {
		return this.productService.getAll(searchTerm)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-storeId/:storeId')
	getByStoreId(@Param('storeId') storeId: string, @Req() req: Request) {
		const user = req.user as IUser
		return this.productService.getByStoreId(storeId, user.id)
	}

	@Get('by-categoryId/:categoryId')
	getByCategoryId(@Param('categoryId') categoryId: string) {
		return this.productService.getByCategoryId(categoryId)
	}

	@Get('by-id/:productId')
	getById(@Req() req: Request, @Param('productId') productId: string) {
		return this.productService.getById(productId)
	}

	@Get('most-popular')
	getMostPopular() {
		return this.productService.getMostPopular()
	}

	@Get('similar/:productId')
	getSimilar(@Param('productId') productId: string) {
		return this.productService.getSimilar(productId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Post(':storeId')
	create(
		@Body() dto: CreateProductDto,
		@Param('storeId') storeId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.productService.create(storeId, user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Put(':productId')
	update(
		@Body() dto: CreateProductDto,
		@Param('productId') productId: string,
		@Req() req: Request,
		@Query('storeId') storeId: string
	) {
		const user = req.user as IUser
		return this.productService.update(productId, storeId, user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':productId')
	delete(
		@Param('productId') productId: string,
		@Query('storeId') storeId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.productService.delete(productId, storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Patch(':productId')
	deleImage(
		@Param('productId') productId: string,
		@Query('storeId') storeId: string,
		@Query('imageId') imageId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.productService.deleImage(productId, storeId, user.id, imageId)
	}
}
