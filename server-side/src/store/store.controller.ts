import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Post,
	Put,
	Req,
	UseGuards
} from '@nestjs/common'
import { StoreService } from './store.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'
import { CreateStoreDto } from './dto/create-store.dto'
import { UpdateStoreDto } from './dto/update-store.dto'

@Controller('stores')
export class StoreController {
	constructor(private readonly storeService: StoreService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('by-id/:id')
	getById(@Param('id') storeId: string, @Req() req: Request) {
		const user = req.user as IUser
		return this.storeService.getById(user.id, storeId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Post()
	create(@Body() dto: CreateStoreDto, @Req() req: Request) {
		const user = req.user as IUser
		return this.storeService.create(user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Put(':id')
	update(
		@Param('id') storeId: string,
		@Body() dto: UpdateStoreDto,
		@Req() req: Request
	) {
		const user = req.user as IUser
		return this.storeService.update(storeId, user.id, dto)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':id')
	delete(@Param('id') storeId: string, @Req() req: Request) {
		const user = req.user as IUser
		return this.storeService.delete(storeId, user.id)
	}

	@Get('all')
	getAll() {
		return this.storeService.getAll()
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('store-By-Owner')
	getStoreByOwner(@Req() req: Request) {
		const user = req.user as IUser
		return this.storeService.getStoreByOwner(user.id)
	}
}
