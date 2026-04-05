import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DummySigner } from 'src/common/schemas/dummy_signer.schema';
import DummySignerHelperService from 'src/common/services/helpers/dummy-signer-helper.service';

@Injectable()
export class DummySignerService {
    constructor(
        private readonly dummySignerHelper: DummySignerHelperService,

        @InjectModel(DummySigner.name) private readonly model: Model<DummySigner>
    ) { }

    async get() {
        return await this.dummySignerHelper.find({});
    }
}
