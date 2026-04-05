import { OrganizationDocument } from '../schemas/organization.schema';

interface ReducedOrganization
  extends Pick<OrganizationDocument, '_id' | 'name' | 'address' | 'email'> {}

export default ReducedOrganization;
