import { ConfigService } from "@nestjs/config";
import DocumentExtractor from "../extractor"
import { AnalyzeDocumentCommand, AnalyzeDocumentCommandInput, AnalyzeDocumentCommandOutput, AnalyzeIDCommandOutput, FeatureType, Block } from "@aws-sdk/client-textract";
import { InternalServerErrorException } from "@nestjs/common";
import { S3Bucket } from "src/common/enums/s3_bucket.enum";
import { TextractionDataMap, TextractionKeyValueOutput } from "src/common/types/textextraction.types";

export default class DocumentAnalysisExtractor extends DocumentExtractor {
    constructor(config: ConfigService) {
        super(config);
    }

    async analyse(
        bucket: S3Bucket,
        key: string,
        features?: FeatureType[]
    ): Promise<AnalyzeDocumentCommandOutput>;

    async analyse(
        bucket: S3Bucket,
        key: string,
        features?: FeatureType[]
    ): Promise<AnalyzeDocumentCommandOutput> {
        if (!features || features.length === 0) {
            throw new InternalServerErrorException('Features parameter is required for document analysis');
        }
        const params: AnalyzeDocumentCommandInput = {
            Document: {
                S3Object: {
                    Bucket: bucket,
                    Name: key
                }
            },
            FeatureTypes: features
        };
        try {
            const cmd = new AnalyzeDocumentCommand(params);
            const response = await this.getClient().send(cmd);
            return response;
        } catch (error: any) {
            throw new Error(`Textract analysis failed: ${error.message}`);
        }
    }

    requestKeyValuePair(
        data: AnalyzeDocumentCommandOutput,
    ): TextractionKeyValueOutput[] {
        const { keyMap, valueMap, blockMap } = this.generateKeyValueMap(data);
        const result: TextractionKeyValueOutput[] = [];

        keyMap.forEach((keyBlcok) => {
            const valueBlock = this.searchValueBlock(keyBlcok, valueMap);
            const key = this.extractTextFromBlock(keyBlcok, blockMap);
            const value = this.extractTextFromBlock(valueBlock, blockMap);

            result.push({ key, value });
        });

        return result;
    }

    private extractTextFromBlock(
        block: Block,
        blockMap: TextractionDataMap,
    ): string {
        let text = '';
        if (block.Relationships && Array.isArray(block.Relationships)) {
            for (const relationship of block.Relationships) {
                if (relationship.Type === 'CHILD' && Array.isArray(relationship.Ids)) {
                    for (const child of relationship.Ids) {
                        const word: Block = blockMap.get(child);
                        // Search related Cordinating LINE
                        if (word) {
                            if (word.BlockType === 'WORD') {
                                text += word.Text + '';
                            }
                            if (word.BlockType === 'SELECTION_ELEMENT') {
                                if (word.SelectionStatus === 'SELECTED') {
                                    text += 'X';
                                }
                            }
                        }
                    }
                }
            }
        }
        return text;
    }

    private searchValueBlock(block: Block, valueMap: TextractionDataMap): Block {
        let valueBlock;
        if (block.Relationships) {
            for (const relationship of block.Relationships) {
                if (relationship.Type === 'VALUE' && Array.isArray(relationship.Ids)) {
                    for (const id of relationship.Ids) {
                        valueBlock = valueMap.get(id);
                    }
                }
            }
        }
        return valueBlock;
    }

    private generateKeyValueMap(data: AnalyzeDocumentCommandOutput): {
        keyMap: TextractionDataMap;
        valueMap: TextractionDataMap;
        blockMap: TextractionDataMap;
    } {
        const blocks: Block[] | undefined = data.Blocks;
        if (!blocks) {
            throw new Error(`Blocks cannot find on:${data.$metadata.cfId}`);
        }
        // Initialize Maps instead of objects
        const keyMap: TextractionDataMap = new Map();
        const valueMap: TextractionDataMap = new Map();
        const blockMap: TextractionDataMap = new Map();

        for (const block of blocks) {
            if (block.BlockType === 'WORD') {
                console.log(block.Text);
            }
            const blockId = block.Id;
            if (blockId) {
                blockMap.set(blockId, block);
                if (block.BlockType === 'KEY_VALUE_SET') {
                    if (block.EntityTypes && block.EntityTypes.includes('KEY')) {
                        keyMap.set(blockId, block);
                    } else {
                        valueMap.set(blockId, block);
                    }
                }
            }
        }

        return { keyMap, valueMap, blockMap };
    }

    private readDocument(data: AnalyzeDocumentCommandOutput) {
        const blocks: Block[] | undefined = data.Blocks;
        if (!blocks) {
            throw new Error(`Blocks cannot find on:${data.$metadata.cfId}`);
        }
        for (const block of blocks) {
            if (block.BlockType === 'WORD') {
                const regex = /4[cd]\.(\d+)/;
                const match = block.Text?.match(regex);
                if (match) {
                    return match[1];
                } else {
                    console.log('No match found', block.Text);
                }
            }
        }
    }


    requestInternalFilter(data: AnalyzeDocumentCommandOutput) {
        return this.readDocument(data);
    }
}