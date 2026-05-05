import {
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Req,
	UseGuards
} from '@nestjs/common'
import { UserService } from './user.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request, Response } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'

@Controller('user')
export class UserController {
	constructor(private readonly userService: UserService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('profile')
	getUser(@Req() req: Request) {
		const user = req.user as IUser
		return this.userService.getById(user.id)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Patch('profile/favorites/:productId')
	async toggleFavorites(
		@Req() req: Request,
		@Param('productId') productId: string
	) {
		const user = req.user as IUser

		return await this.userService.toggleFavorites(productId, user.id)
	}
}
