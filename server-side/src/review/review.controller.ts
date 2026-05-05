import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Req,
	UseGuards
} from '@nestjs/common'
import { ReviewService } from './review.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'
import { CreateReviewDto } from './dto/create-review.dto'

@Controller('review')
export class ReviewController {
	constructor(private readonly reviewService: ReviewService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-storeId/:storeId')
	getByStoreId(@Param('storeId') storeId: string) {
		return this.reviewService.getByStoreId(storeId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get(':id')
	getById(@Param('id') id: string, @Req() req: Request) {
		const user = req.user as IUser
		return this.reviewService.getById(id, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-productId/:productId')
	getByProductId(@Param('productId') productId: string, @Req() req: Request) {
		const user = req.user as IUser
		return this.reviewService.getById(productId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Post(':productId/:storeId')
	create(
		@Body() dto: CreateReviewDto,
		@Req() req: Request,
		@Param('productId') productId: string,
		@Param('storeId') storeId: string
	) {
		const user = req.user as IUser
		return this.reviewService.create(dto, user.id, storeId, productId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':reviewId')
	delete(@Req() req: Request, @Param('reviewId') reviewId: string) {
		const user = req.user as IUser
		return this.reviewService.delete(user.id, reviewId)
	}
}
