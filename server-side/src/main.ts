import { NestFactory } from '@nestjs/core'
import { AppModule } from './app.module'

import cookieParser from 'cookie-parser'
import morgan from 'morgan'
import { BadRequestException, ValidationPipe } from '@nestjs/common'

async function bootstrap() {
	const app = await NestFactory.create(AppModule)

	app.use(cookieParser())
	app.enableCors({
		origin: [process.env.CLIENT_URL],
		credentials: true,
		exposedHeaders: 'set-cookies'
	})

	app.useGlobalPipes(
		new ValidationPipe({
			whitelist: true,
			forbidNonWhitelisted: false,
			transform: true,
			transformOptions: { enableImplicitConversion: true },
			exceptionFactory: errors => {
				console.log('VALIDATION ERRORS:', JSON.stringify(errors, null, 2))
				return new BadRequestException(errors)
			}
		})
	)
	app.use(morgan('dev'))

	app.setGlobalPrefix('api')

	await app.listen(5001)
}
bootstrap().catch(err => {
	console.error(err)
	process.exit(1)
})
