import { SetMetadata } from '@nestjs/common';
import { Permission } from '../schemas/user.schema';

export const RequirePermissions = (...permissions: Permission[]) =>
    SetMetadata('permissions', permissions); 