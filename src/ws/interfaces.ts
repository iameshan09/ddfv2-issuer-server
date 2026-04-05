import UserSrc from "src/common/enums/user_src.enum";

export interface WebSocketAuthenticatedResponse {
    user: string;
    type: UserSrc;
}