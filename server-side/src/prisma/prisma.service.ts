import { Injectable, OnModuleDestroy, OnModuleInit } from '@nestjs/common'
import { ConfigService } from '@nestjs/config'
import { Pool } from 'pg'
import { PrismaPg } from '@prisma/adapter-pg'
import { PrismaClient } from '../../generated/prisma/client'

@Injectable()
export class PrismaService
	extends PrismaClient
	implements OnModuleInit, OnModuleDestroy
{
	private readonly pool: Pool

	constructor(private readonly config: ConfigService) {
		const url = config.getOrThrow<string>('DATABASE_URL')

		const pool = new Pool({ connectionString: url })
		const adapter = new PrismaPg(pool)

		super({ adapter })

		this.pool = pool
	}

	async onModuleInit() {
		await this.$connect()
	}

	async onModuleDestroy() {
		await this.$disconnect()
		await this.pool.end()
	}
}
