import { Controller, Get, Param, Req, UseGuards } from '@nestjs/common'
import { StatisticsService } from './statistics.service'
import { AuthGuard } from '@nestjs/passport'
import type { Request } from 'express'
import { IUser } from 'src/auth/interfaces/user.interface'

@Controller('statistics')
export class StatisticsController {
	constructor(private readonly statisticsService: StatisticsService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('main/:storeId')
	async getMainStatistics(
		@Param('storeId') storeId: string,
		@Req() req: Request
	) {
		const { id: userId } = req.user as IUser
		return this.statisticsService.getMainStatistics(storeId, userId)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Get('middle/:storeId')
	async getMiddleStatistics(
		@Param('storeId') storeId: string,
		@Req() req: Request
	) {
		const { id: userId } = req.user as IUser
		return this.statisticsService.getMiddleStatistics(storeId, userId)
	}
}
