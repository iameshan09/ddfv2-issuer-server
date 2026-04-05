import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import DconfigStatusEnum from 'src/common/enums/d-config-status.enum';
import DConfigType from 'src/common/enums/d-config-type.enum';
import { InternalErrorException } from 'src/common/exceptions/http/internal-error.exception';
import { OrganizationNotFoundException } from 'src/common/exceptions/http/organization/organization.not-found.exception';
import { OrganizationFilter } from 'src/common/interfaces/filters/organization.filter.interface';
import ReducedOrganization from 'src/common/interfaces/organization-schema.interfaces';
import Dconfig from 'src/common/schemas/d-config.schema';
import {
  Organization,
  OrganizationDocument,
} from 'src/common/schemas/organization.schema';

@Injectable()
export class OrganizationHelper {
  constructor(
    @InjectModel(Organization.name) private readonly model: Model<Organization>,
  ) {}

  async findByIdOrThrow(
    id: string | Types.ObjectId,
  ): Promise<OrganizationDocument> {
    const org = await this.model.findById(id);
    if (!org) {
      throw new OrganizationNotFoundException(
        `Organization with ID ${id} not found`,
      );
    }

    return org;
  }

  isActive(org: OrganizationDocument): boolean {
    return org.isActive === true;
  }

  async findByFilter(
    filter: OrganizationFilter,
  ): Promise<OrganizationDocument[]> {
    const query: FilterQuery<OrganizationDocument> = {};
    if (filter.name) {
      query.name = { $regex: new RegExp(filter.name, 'i') };
    }

    if (filter.organizationType) {
      query.organizationType = filter.organizationType;
    }

    if (filter.email) {
      query.email = { $regex: new RegExp(filter.email, 'i') };
    }

    if (filter.isActive !== undefined) {
      query.isActive = filter.isActive;
    }
    return this.model.find(query).exec();
  }

  async findFirstOrThrow(): Promise<OrganizationDocument> {
    const org = await this.model.findOne();
    if (!org) {
      throw new OrganizationNotFoundException(`Organization not found`);
    }

    return org;
  }

  validateEvmConfig(dConfig: Dconfig): void {
    if (dConfig.status !== DconfigStatusEnum.ADDED) {
      throw new InternalErrorException('EVM config is not added');
    }

    if (dConfig.type !== DConfigType.SMART_CONTRACT) {
      if (!dConfig.evmConfig) {
        throw new InternalErrorException('EVM config is not added');
      }

      if (!dConfig.evmConfig.wallets.length) {
        throw new InternalErrorException('EVM config wallets are not added');
      }
    }
  }

  convertToAuditTrailIssueAuthority(
    orgDocument: OrganizationDocument,
  ): ReducedOrganization {
    return {
      _id: orgDocument._id,
      name: orgDocument.name,
      address: orgDocument.address,
      email: orgDocument.email,
    };
  }
}
