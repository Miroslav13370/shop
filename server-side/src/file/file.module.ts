import { Module } from '@nestjs/common'
import { FileService } from './file.service'
import { FileController } from './file.controller'
import { ServeStaticModule } from '@nestjs/serve-static'

@Module({
	imports: [
		ServeStaticModule.forRoot({
			rootPath: `${process.cwd()}/uploads`,
			serveRoot: '/uploads'
		})
	],
	controllers: [FileController],
	providers: [FileService],
	exports: [FileService]
})
export class FileModule {}
