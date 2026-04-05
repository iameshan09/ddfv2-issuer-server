import { Body, Controller, Get, Param, Patch, Post } from '@nestjs/common';
import { OrganizationService } from './organization.service';
import { CreateOrganizationDto } from './dtos/create.dto';
import { UpdateOrganizationDto } from './dtos/update.dto';
import { IdIncludedParamDto } from 'src/common/dtos/param.id.dto';

@Controller('organization')
export class OrganizationController {
    constructor(
        private readonly service: OrganizationService
    ) { }

    @Post()
    async create(@Body() body: CreateOrganizationDto) {
        return this.service.create(body);
    }

    @Patch(':id')
    async update(@Body() body: UpdateOrganizationDto, @Param() param: IdIncludedParamDto) {
        return this.service.update(param.id, body);
    }

    @Get()
    async get() {
        return this.service.get();
    }

    @Get(':id')
    async pick(@Param() param: IdIncludedParamDto) {
        return this.service.pick(param.id)
    }

}
