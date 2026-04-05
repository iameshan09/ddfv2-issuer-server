import { IsNotEmpty, IsMongoId, IsArray, ArrayMinSize } from 'class-validator';

class ReadNotificationsDto {
    @IsNotEmpty()
    @IsArray()
    @ArrayMinSize(1)
    @IsMongoId({ each: true })
    ids: string[];
}

export default ReadNotificationsDto;
