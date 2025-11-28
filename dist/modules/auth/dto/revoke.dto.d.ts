export declare class RevokeTokenDto {
    jti: string;
    userId: string;
    reason?: string;
}
export declare class RevokeUserDto {
    userId: string;
    reason: 'disable' | 'delete' | 'compromise';
}
