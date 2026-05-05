import { FilesInterceptor } from '@nestjs/platform-express'
import {
	Body,
	Controller,
	Delete,
	Param,
	Post,
	UploadedFiles,
	UseGuards,
	UseInterceptors
} from '@nestjs/common'
import { FileService } from './file.service'
import { AuthGuard } from '@nestjs/passport'

@Controller('files')
export class FileController {
	constructor(private readonly fileService: FileService) {}

	@UseGuards(AuthGuard('jwt-access'))
	@Post()
	@UseInterceptors(FilesInterceptor('files'))
	saveFiles(@UploadedFiles() files: Express.Multer.File[]) {
		return this.fileService.saveFiles(files)
	}

	@UseGuards(AuthGuard('jwt-access'))
	@Delete(':filename')
	deleteFile(@Param('filename') filename: string) {
		return this.fileService.deleteFile(filename)
	}
}
