import { Module } from '@nestjs/common'
import { StatisticsService } from './statistics.service'
import { StatisticsController } from './statistics.controller'
import { StoreModule } from 'src/store/store.module'

@Module({
	imports: [StoreModule],
	controllers: [StatisticsController],
	providers: [StatisticsService]
})
export class StatisticsModule {}
