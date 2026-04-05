import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import SignerNotFound from 'src/common/exceptions/http/signer/signer-not-found.exception';
import { Signer } from 'src/common/schemas/signer.schema';

@Injectable()
class SignerHelperService {
  constructor(
    @InjectModel(Signer.name)
    private readonly signerModel: Model<Signer>,
  ) {}

  async findByIdOrThrow(id: string | Types.ObjectId) {
    const signer = await this.signerModel.findById(id);

    if (!signer) throw new SignerNotFound('Signer not found');

    return signer;
  }
}

export default SignerHelperService;
