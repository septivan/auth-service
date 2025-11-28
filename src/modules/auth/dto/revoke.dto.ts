import { IsUUID, IsOptional, IsString } from 'class-validator';

export class RevokeTokenDto {
  @IsString()
  jti: string;

  @IsUUID()
  userId: string;

  @IsOptional()
  @IsString()
  reason?: string;
}

export class RevokeUserDto {
  @IsUUID()
  userId: string;

  @IsString()
  reason: 'disable' | 'delete' | 'compromise';
}
