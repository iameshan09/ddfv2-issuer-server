// import { ConfigModule, ConfigService } from "@nestjs/config";
// import { TypeOrmModuleAsyncOptions } from "@nestjs/typeorm";
// import { join } from "path";

// export const typeormModuleAsyncOptions: TypeOrmModuleAsyncOptions = {
//     imports: [ConfigModule],
//     useFactory: async (config: ConfigService) => {
//         console.log('Database configuration:', {
//             host: config.get<string>('DB_HOST'),
//             port: config.get<string>('DB_PORT'),
//             username: config.get<string>('DB_USERNAME'),
//         });
//         return {
//             type: 'postgres',
//             host: config.get<string>('DB_HOST'),
//             port: parseInt(config.get<string>('DB_PORT') ?? '', 10),
//             password: config.get<string>('DB_PASSWORD'),
//             username: config.get<string>('DB_USERNAME'),
//             entities: [join(process.cwd(), 'dist', '**', '*.entity{.ts,.js}')],
//             database: config.get<string>('DB_NAME'),
//             synchronize: true,
//             logging: true,
//         }
//     },
//     inject: [ConfigService],
// }