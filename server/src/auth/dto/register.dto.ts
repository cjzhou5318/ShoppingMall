import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MaxLength, MinLength } from 'class-validator';

export class RegisterDto {
  @ApiProperty({ example: 'buyer@example.com' })
  @IsEmail({}, { message: '邮箱格式不正确' })
  @MaxLength(120)
  email: string;

  @ApiProperty({ example: '张三' })
  @IsString()
  @MinLength(2, { message: '昵称至少 2 个字符' })
  @MaxLength(60)
  name: string;

  @ApiProperty({ example: 'password123', minLength: 8 })
  @IsString()
  @MinLength(8, { message: '密码至少 8 位' })
  @MaxLength(72)
  password: string;
}
