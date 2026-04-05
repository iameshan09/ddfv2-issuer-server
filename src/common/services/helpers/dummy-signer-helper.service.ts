import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { FilterQuery, Model, Types } from 'mongoose';
import { DummySignerNotFound } from 'src/common/exceptions/http/dummy-signer/dummy-signer-not-found.exception';
import { DummySignerFilter } from 'src/common/interfaces/filters/dummy-signer.filter.interface';
import {
  DummySigner,
  DummySignerDocument,
} from 'src/common/schemas/dummy_signer.schema';
import { query } from 'winston';

@Injectable()
class DummySignerHelperService {
  constructor(
    @InjectModel(DummySigner.name) private readonly model: Model<DummySigner>,
  ) {}

  async findByIdOrThrow(id: string): Promise<DummySignerDocument> {
    const dummySigner = await this.model.findById(id);
    if (!dummySigner) {
      throw new DummySignerNotFound(`Dummy Signer Record from ${id} not found`);
    }
    return dummySigner;
  }

  async findMultipleByIdOrThrow(
    ids: (string | Types.ObjectId)[],
  ): Promise<DummySignerDocument[]> {
    const $in = ids.map((id) =>
      typeof id === 'string' ? new Types.ObjectId(id) : id,
    );
    const dummySigners = await this.model.find({ _id: { $in } });
    const missingIds = ids.filter(
      (id) => !dummySigners.some((dummySigner) => dummySigner._id.equals(id)),
    );
    if (missingIds.length) {
      throw new DummySignerNotFound(
        `Dummy Signer Record from ${missingIds.join(', ')} not found`,
      );
    }
    return dummySigners;
  }

  async find(filter: DummySignerFilter, logic: 'or' | 'and' = 'and') {
    const query = this.buildDummySignerQuery(filter, logic);
    return await this.model.find(query);
  }

  private buildDummySignerQuery(
    filter: DummySignerFilter,
    logic: 'or' | 'and' = 'and',
  ) {
    const conditions: FilterQuery<DummySignerDocument>[] = [];

    if (filter.email) {
      conditions.push({ email: { $regex: new RegExp(filter.email, 'i') } });
    }

    if (filter.name) {
      conditions.push({
        firstName: { $regex: new RegExp(filter.name, 'i') },
      });
    }

    if (filter._id) {
      conditions.push({ _id: new Types.ObjectId(filter._id) });
    }

    if (logic === 'or' && conditions.length > 0) {
      return { $or: conditions };
    }

    const query: FilterQuery<DummySignerDocument> = {};
    for (const condition of conditions) {
      Object.assign(query, condition);
    }

    return query;
  }
}

export default DummySignerHelperService;
