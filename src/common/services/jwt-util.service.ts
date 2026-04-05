import { Injectable } from "@nestjs/common";
import { JsonWebTokenError, JwtService } from "@nestjs/jwt";
import { JwtPayload } from "../interfaces/auth/jwt.interfaces";

@Injectable()
export class JwtUtilService {
    constructor(private readonly jwt: JwtService) { }

    encode(payload: JwtPayload): string {
        const expiresIn: string = payload.expierdIn;
        let extras: { [key: string]: any } = {};
        if (payload.extras) {
            extras = payload.extras.size === 0 ? {} : this.mapToObject(payload.extras)
        }
        return this.jwt.sign({ sub: payload.sub, action: payload.action, extras: extras }, { expiresIn });
    }

    async decode(token: string): Promise<JwtPayload> {
        try {
            const decoded = await this.jwt.verify(token);

            let extras: Map<string, string> = new Map();
            if (decoded.extras) {
                extras = this.objectToStringMap(decoded.extras);
            }
            return {
                sub: decoded.sub,
                action: decoded.action,
                extras,
                expierdIn: decoded.expierdIn
            }
        } catch (err) {
            if (err === 'TokenExpiredError') {
                throw new Error();
            } else {
                throw new Error();
            }
        }
    }


    private mapToObject(map: Map<any, any>): { [key: string]: any } {
        const obj: { [key: string]: any } = {};
        map.forEach((value, key) => {
            obj[String[key]] = value;
        })
        return obj;
    }

    private objectToStringMap(obj: Record<string, any>): Map<string, string> {
        const stringMap = new Map<string, string>();
        for (const [key, value] of Object.entries(obj)) {
            stringMap.set(key, String(value))
        }
        return stringMap;
    }
}