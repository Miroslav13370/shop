import { Injectable, NotFoundException } from '@nestjs/common'
import { ensureDir, writeFile, remove, pathExists } from 'fs-extra'
import { IFileResponse } from './interfaces/file.interface'
import { extname, join } from 'path'
import { randomUUID } from 'crypto'
import 'multer'

@Injectable()
export class FileService {
	async saveFiles(files: Express.Multer.File[], folder: string = 'products') {
		if (!files?.length)
			throw new NotFoundException('Вы не передали ни одного файла')
		const outDir = join(process.cwd(), 'uploads', folder)

		await ensureDir(outDir)

		const response: IFileResponse[] = await Promise.all(
			files.map(async file => {
				const fileName = `${randomUUID()}${extname(file.originalname)}`

				const fileDir = join(outDir, fileName)

				await writeFile(fileDir, file.buffer)

				return {
					url: `/uploads/${folder}/${fileName}`,
					name: fileName
				}
			})
		)
		return response
	}

	async deleteFile(fileName: string, folder: string = 'products') {
		const filePath = join(process.cwd(), 'uploads', folder, fileName)

		const exists = await pathExists(filePath)

		if (!exists) {
			throw new NotFoundException('Файл не найден')
		}

		await remove(filePath)

		return true
	}
}
