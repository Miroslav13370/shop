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
import { ColorService } from './color.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'
import { CreateColorDto } from './dto/create-color.dto'

@Controller('color')
export class ColorController {
	constructor(private readonly colorService: ColorService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-id/:id')
	getById(
		@Query('storeId') storeId: string,
		@Param('id') colorId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.colorService.getById(colorId, storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-storeId/:storeId')
	getByStoreId(@Req() req: Request, @Param('storeId') storeId: string) {
		const user = req.user as IUser
		return this.colorService.getByStoreId(storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Post()
	create(
		@Query('storeId') storeId: string,
		@Body() dto: CreateColorDto,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.colorService.create(storeId, user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Put(':id')
	update(
		@Param('id') colorId: string,
		@Body() dto: CreateColorDto,
		@Query('storeId') storeId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.colorService.update(colorId, dto, storeId, user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':id')
	delete(
		@Query('storeId') storeId: string,
		@Param('id') colorId: string,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.colorService.delete(colorId, storeId, user.id)
	}
}
