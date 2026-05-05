import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Query,
	Req,
	UseGuards
} from '@nestjs/common'
import { CategoryService } from './category.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'
import { CreateСategoryDto } from 'src/category/dto/create-category.dto'

@Controller('categories')
export class CategoryController {
	constructor(private readonly categoryService: CategoryService) {}

	@Get('by-id/:id')
	getById(@Param('id') сategoryId: string) {
		return this.categoryService.getById(сategoryId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-storeId/:storeId')
	getByStoreId(@Req() req: Request, @Param('storeId') storeId: string) {
		const user = req.user as IUser
		return this.categoryService.getByStoreId(storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Post('create/:storeId')
	create(
		@Body() dto: CreateСategoryDto,
		@Req() req: Request,
		@Param('storeId') storeId: string
	) {
		const user = req.user as IUser
		return this.categoryService.create(storeId, user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Put(':id')
	update(
		@Param('id') сategoryId: string,
		@Body() dto: CreateСategoryDto,
		@Query('storeId') storeId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.categoryService.update(сategoryId, dto, storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':id')
	delete(
		@Query('storeId') storeId: string,
		@Param('id') сategoryId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.categoryService.delete(сategoryId, storeId, user.id)
	}
}
