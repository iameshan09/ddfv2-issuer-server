import { Request } from "express";
import { JwtAction } from "../enums/jwt.action.enum";

interface ActionTokenRequest extends Request {
    auth: {
        sub: string;
        action: JwtAction;
    }
}

interface DeprycatedRequest<T = any> extends Request {
    auth: {
        sub: string;
    }
    decrypted: T;
}

export { ActionTokenRequest, DeprycatedRequest };