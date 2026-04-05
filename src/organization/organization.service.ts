import { Inject, Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import {
  Organization,
  OrganizationDocument,
} from 'src/common/schemas/organization.schema';
import { OrganizationHelper } from 'src/common/services/helpers/organization.helper';
import { CreateOrganizationDto } from './dtos/create.dto';
import { UpdateOrganizationDto } from './dtos/update.dto';

@Injectable()
export class OrganizationService {
  constructor(
    // Schema Injections
    @InjectModel(Organization.name) private readonly model: Model<Organization>,

    private readonly organizationHelper: OrganizationHelper,
  ) {}

  async create(dto: CreateOrganizationDto) {
    await this.validateOrganizationCreation(dto);
    const organization = new this.model(this.mapDtoToCreate(dto));
    return await organization.save();
  }

  async update(
    id: string,
    dto: UpdateOrganizationDto,
  ): Promise<OrganizationDocument> {
    const org = await this.organizationHelper.findByIdOrThrow(id);
    // ensure name is unique
    if (dto.name && dto.name !== org.name) {
      const exist =
        (
          await this.organizationHelper.findByFilter({
            name: dto.name,
            isActive: true,
          })
        ).length > 0;
      if (exist) {
        // Todo: Need to implement custom error
        throw new Error(`Organization name "${dto.name}" already exists.`);
      }
    }
    const updatedData = this.mapDtoToUpdate(dto);
    Object.assign(org, updatedData);
    return org.save();
  }

  async get(): Promise<OrganizationDocument[]> {
    return await this.organizationHelper.findByFilter({});
  }

  async pick(id: string): Promise<OrganizationDocument> {
    return this.organizationHelper.findByIdOrThrow(id);
  }

  private async validateOrganizationCreation(dto: CreateOrganizationDto) {
    // Checking Email Replaced
    const isEmailReplaced =
      (
        await this.organizationHelper.findByFilter({
          email: dto.email,
          isActive: true,
        })
      ).length > 0;
    if (isEmailReplaced) {
      // Todo: Need to implement custom error
      throw new Error();
    }
  }

  private mapDtoToCreate(dto: CreateOrganizationDto): Partial<Organization> {
    const { name, organizationType, email, isActive = true, address } = dto;

    return {
      name,
      organizationType,
      email: email?.toLocaleLowerCase().trim(),
      isActive,
      address: address
        ? {
            street: address.street?.trim(),
            city: address.city?.trim(),
            state: address.state?.trim(),
            postalCode: address.postalCode?.trim(),
            country: address.country?.trim(),
          }
        : undefined,
    };
  }

  private mapDtoToUpdate(dto: UpdateOrganizationDto): Partial<Organization> {
    const update: Partial<Organization> = {};

    if (dto.name) {
      update.name = dto.name.trim();
    }

    if (dto.organizationType) {
      update.organizationType = dto.organizationType;
    }

    if (dto.address) {
      update.address = {
        street: dto.address.street?.trim(),
        city: dto.address.city?.trim(),
        state: dto.address.state?.trim(),
        postalCode: dto.address.postalCode?.trim(),
        country: dto.address.country?.trim(),
      };
    }

    return update;
  }
}
