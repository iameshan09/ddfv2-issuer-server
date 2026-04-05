import { ExternalUser } from '../schemas/external-user.schema';
import { InternalUser } from '../schemas/internal-user.schema';

type UserPath = typeof InternalUser.name | typeof ExternalUser.name;
