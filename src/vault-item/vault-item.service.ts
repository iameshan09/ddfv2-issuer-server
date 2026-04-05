import { Injectable } from '@nestjs/common';
import { CreateVaultItemDto } from './dto/create-vault-item.dto';
import { UpdateVaultItemDto } from './dto/update-vault-item.dto';
import { InjectModel } from '@nestjs/mongoose';
import { VaultItem } from './entities/vault-item.entity';
import { Model, PipelineStage, Types } from 'mongoose';
import FilebaseService from 'src/common/services/filebase.service';
import Web3Service from 'src/common/services/web3.service';
import EnvVariableService from 'src/common/services/env-variable.service';
import VaultItemHelperService from 'src/common/services/helpers/vault-item.helper.service';
import RbacUserAuthRequest from 'src/common/interfaces/rbac-user-auth-request.interface';
import GetVaultItemsQueryDto from 'src/doc/dto/get-vault-items-query.dto';
import { CUSTOM_COLLECTION_NAME_DOC_CATEGORY } from 'src/common/constants/custom_collection_names.constants';
import { VaultItemType } from 'src/common/enums/vault-item-type.enum';
import { createCaseInsensitiveExactMatchRegex } from 'src/utils/regex.utils';
import SortingMethod from 'src/common/enums/sorting-method.enum';
import {
  AuditTrail,
  CustomDocResponse,
  CustomEvmTransaction,
  CustomHcsData,
  IPersistedAuditTrailData,
  ViewDocPayload,
} from 'src/doc/doc.interfaces';
import DConfigType from 'src/common/enums/d-config-type.enum';
import PersistedEvmConfig from 'src/common/schemas/persisted-evm-config.schema';
import { DocDresponse } from 'src/common/interfaces/doc.interfaces';
import { toObjectId } from 'src/utils/string.utils';
import ModifyDocsCategoryDto from 'src/common/dtos/modify-docs-category.dto';
import DocCategoryHelperService from 'src/common/services/helpers/doc-category.helper.service';
import { WinstonLoggerService } from 'src/common/services/winston-logger.service';

@Injectable()
export class VaultItemService {
  private endorsementPrivateKey: string;
  constructor(
    @InjectModel(VaultItem.name) private readonly model: Model<VaultItem>,
    private readonly helperService: VaultItemHelperService,
    private readonly filebaseService: FilebaseService,
    private readonly web3Service: Web3Service,
    private readonly env: EnvVariableService,
    private readonly docCategoryHelperService: DocCategoryHelperService,
    private readonly logger: WinstonLoggerService,
  ) {
    this.endorsementPrivateKey = this.env.getEndorsementPrivateKey();
  }

  async getVaultItems(req: RbacUserAuthRequest, query: GetVaultItemsQueryDto) {
    const userId = req.user._id;
    const { skip, limit, search, sortMethod, sortField } = query;

    const pipeline: PipelineStage[] = [
      {
        $match: {
          owner: userId,
          category: { $exists: false },
        },
      },
      {
        $unionWith: {
          coll: CUSTOM_COLLECTION_NAME_DOC_CATEGORY,
          pipeline: [
            {
              $match: {
                createdBy: userId,
              },
            },
            {
              $project: {
                name: '$name',
                addedAt: '$createdAt',
                updatedAt: '$updatedAt',
                type: VaultItemType.FOLDER,
              },
            },
          ],
        },
      },
    ];

    if (search) {
      const $regex = createCaseInsensitiveExactMatchRegex(search);
      pipeline.push({
        $match: {
          $or: [
            {
              title: { $regex },
            },
            {
              name: { $regex },
            },
          ],
        },
      });
    }

    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        _id: 0,
        id: { $ifNull: ['$int_ref', '$_id'] },
        title: '$title',
        fileUrl: '$fileUrl',
        name: 1,
        updatedAt: 1,
        addedAt: {
          $cond: [{ $ifNull: ['$title', false] }, '$createdAt', '$addedAt'],
        },
        type: {
          $cond: [{ $ifNull: ['$title', false] }, VaultItemType.DOC, '$type'],
        },
        sortPriority: {
          $cond: [
            {
              $eq: [
                {
                  $cond: [
                    { $ifNull: ['$title', false] },
                    VaultItemType.DOC,
                    '$type',
                  ],
                },
                VaultItemType.FOLDER,
              ],
            },
            0,
            1,
          ],
        },
      },
    };

    let customSort: Record<string, 1 | -1> | undefined = undefined;
    if (sortMethod && sortField) {
      customSort = {
        [sortField]: sortMethod === SortingMethod.ASC ? 1 : -1,
      };
    }

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        ...(customSort || { sortPriority: 1, addedAt: -1 }),
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];

    if (skip) dataFacetStages.push({ $skip: skip });
    if (limit) dataFacetStages.push({ $limit: limit });

    pipeline.push({
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    });

    const result = await this.model
      .aggregate<CustomDocResponse>(pipeline)
      .exec();

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;

    return { data, totalRecords };
  }

  private async getPersistedAuditData(cid: string) {
    const data = await this.filebaseService.getText(cid);
    return JSON.parse(data) as IPersistedAuditTrailData;
  }

  async getDoc(req: RbacUserAuthRequest, id: string) {
    const docDocument = await this.helperService.findByIntRefAndOwnerOrThrow(
      toObjectId(id),
      toObjectId(req.user._id),
    );
    const doc = docDocument.toObject();

    //this.helperService.ensureDocOwnerShouldBeUser(doc, req.user._id);

    let docCidAndHash: DocDresponse;
    let dData: CustomHcsData | CustomEvmTransaction;
    let persistedAuditData: IPersistedAuditTrailData | undefined;

    // Helper function for audit data
    const fetchPersistedAuditData = async (cid?: string) =>
      cid ? await this.getPersistedAuditData(cid) : undefined;

    if (doc.dConfig.type === DConfigType.SMART_CONTRACT) {
      const { network } = doc.dConfig.evmConfig as PersistedEvmConfig;
      [docCidAndHash, dData] = await Promise.all([
        this.helperService.getDocDresponseForSmartContract(
          doc.org,
          doc._id,
          network,
        ),
        this.web3Service.getTransaction(doc.txHash as string, network),
      ]);
      // TODO: No audit log for smart contract
      persistedAuditData = undefined;
    } else {
      const messageTxId = this.helperService.ensureMessageTxIdExists(doc);
      docCidAndHash =
        await this.helperService.getDocDresponseForConsensus(messageTxId);
      dData = { messageTxId };
      persistedAuditData = await fetchPersistedAuditData(
        docCidAndHash.auditLogCid,
      );
    }

    const buffer = await this.helperService.getPublicDocumentBuffer(
      docCidAndHash.cid,
      doc,
      this.endorsementPrivateKey,
    );

    const verificationMetadata = this.helperService.getVerificationMetadata(
      buffer,
      docCidAndHash.sha256,
    );

    let auditTrail: AuditTrail | undefined = persistedAuditData
      ? {
          ...persistedAuditData,
          dDataType: doc.dConfig.type as DConfigType,
          dData,
        }
      : undefined;

    const payload: ViewDocPayload = {
      id: doc._id,
      verificationMetadata,
      auditTrail,
    };

    return { payload, buffer };
  }

  async getDocsByCategory(
    req: RbacUserAuthRequest,
    query: GetVaultItemsQueryDto,
    categoryId: string,
  ) {
    const userId = req.user._id;
    const { skip, limit, search, sortField, sortMethod } = query;
    const category = toObjectId(categoryId);

    const pipeline: PipelineStage[] = [
      {
        $match: {
          owner: userId,
          category,
          ...(search
            ? {
                title: {
                  $regex: createCaseInsensitiveExactMatchRegex(search),
                },
              }
            : {}),
        },
      },
    ];

    const projectFieldsStage: PipelineStage.FacetPipelineStage = {
      $project: {
        id: '$int_ref',
        title: '$title',
        addedAt: '$endorsedAt',
        updatedAt: '$updatedAt',
        fileUrl: '$fileUrl',
        _id: 0,
      },
    };
    let customSort: Record<string, 1 | -1> | undefined = undefined;
    if (sortMethod && sortField) {
      customSort = {
        [sortField]: sortMethod === SortingMethod.ASC ? 1 : -1,
      };
    }

    const sortStage: PipelineStage.FacetPipelineStage = {
      $sort: {
        ...(customSort || { sortPriority: 1, addedAt: -1 }),
      },
    };

    const dataFacetStages: PipelineStage.FacetPipelineStage[] = [
      projectFieldsStage,
      sortStage,
    ];
    if (skip) dataFacetStages.push({ $skip: skip });
    if (limit) dataFacetStages.push({ $limit: limit });

    pipeline.push({
      $facet: {
        data: dataFacetStages,
        totalRecords: [{ $count: 'count' }],
      },
    });

    const result = await this.model
      .aggregate<CustomDocResponse>(pipeline)
      .exec();

    const data = result[0]?.data || [];
    const totalRecords = result[0]?.totalRecords?.[0]?.count || 0;
    return { data, totalRecords };
  }

  async modifyDocsCategory(
    req: RbacUserAuthRequest,
    body: ModifyDocsCategoryDto,
  ) {
    const docCategory = await this.docCategoryHelperService.findByIdOrThrow(
      body.categoryId,
    );
    this.docCategoryHelperService.ensureCreatedBy(docCategory, req.user._id);
    const $in = body.docs.map((doc) => new Types.ObjectId(doc));
    const updateWriteOpResult = await this.model.updateMany(
      { int_ref: { $in }, owner: req.user._id },
      { $set: { category: docCategory._id } },
    );

    this.logger.log(
      `Found ${updateWriteOpResult.matchedCount} docs and modified ${updateWriteOpResult.modifiedCount} no of docs category to ${docCategory.name}`,
    );

    return true;
  }
}
