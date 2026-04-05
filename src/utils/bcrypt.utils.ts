import * as bcrypt from 'bcryptjs';
import { ConfigService } from '@nestjs/config';

const configService = new ConfigService();

const saltOrRounds = configService.get<string>('SALT_OR_ROUNDS') || '';

const hashPassword = async (password: string): Promise<string> => {
    const salt = await bcrypt.genSalt(Number(saltOrRounds));
    return bcrypt.hash(password, salt);
};

const comparePassword = (
    password: string,
    hashed: string,
): Promise<boolean> => {
    return bcrypt.compare(password, hashed);
};

export { hashPassword, comparePassword };
