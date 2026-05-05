import { IsEmail, IsOptional, IsString, MinLength } from 'class-validator'

export class AuthDto {
	@IsOptional()
	@IsString()
	name?: string

	@IsString({ message: 'Почта обязательна' })
	@IsEmail({}, { message: 'Некорректная почта' })
	email!: string

	@IsString({ message: 'Пароль обязателен' })
	@MinLength(6, { message: 'Минимум 6 символов' })
	password!: string
}
