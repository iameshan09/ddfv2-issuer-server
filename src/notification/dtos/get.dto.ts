import { IsNotEmpty, IsNumberString } from 'class-validator';
import { Transform } from 'class-transformer';

class GetNotificationsDto {
    @Transform(({ value }) => value.trim())
    @IsNotEmpty()
    @IsNumberString()
    skip: string;

    @Transform(({ value }) => value.trim())
    @IsNotEmpty()
    @IsNumberString()
    limit: string;
}

export default GetNotificationsDto;