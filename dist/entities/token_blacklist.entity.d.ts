export declare class TokenBlacklist {
    id: string;
    token_jti: string | null;
    user_id: string | null;
    reason: string | null;
    created_at: Date;
    expires_at: Date | null;
}
