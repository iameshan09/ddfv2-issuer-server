import { IsNotEmpty, IsString } from 'class-validator';

export default class KYCSessionRequest {
    @IsNotEmpty()
    @IsString()
    sessionId: string;
}
