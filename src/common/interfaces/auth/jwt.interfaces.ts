export interface JwtPayload {
    sub: string;
    action: string;
    extras?: Map<string, string>;
    expierdIn: string;
}