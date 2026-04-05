import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as AWS from 'aws-sdk';
import { ProcessRekogntionResponse } from '../types/face-rekognition.types';

@Injectable()
export default class FaceRekognitionService {
    private rekognition: AWS.Rekognition;

    constructor(private readonly configService: ConfigService) {
        AWS.config.update({
            accessKeyId: this.configService.get<string>('AWS_ACCESS_KEY_ID'),
            secretAccessKey: this.configService.get<string>('AWS_SECRET_ACCESS_KEY'),
            region: this.configService.get<string>('AWS_REGION'),
        });
        this.rekognition = new AWS.Rekognition();
    }

    async createSession() {
        try {
            const session = this.rekognition.createFaceLivenessSession().promise();
            const { SessionId } = await session;
            return SessionId;
        } catch (error) {
            console.log('error', error);

            throw error;
        }
    }

    private async getLivenessResult(SessionId: string, livenessRate = 70) {
        const result = await this.rekognition
            .getFaceLivenessSessionResults({ SessionId })
            .promise();
        const img = result.ReferenceImage?.Bytes;
        const confidence = result.Confidence;
        const status = result.Status;

        if (confidence === undefined || confidence < livenessRate) {
            throw new UnauthorizedException('Not an live image');
        }
        return { img, confidence, status };
    }

    async processRekognition(
        session_id: string,
        buffer: Buffer,
    ): Promise<ProcessRekogntionResponse> {
        try {
            const { img } = await this.getLivenessResult(session_id);
            if (!img) {
                throw new UnauthorizedException('Liveness session failer');
            }

            const params: AWS.Rekognition.CompareFacesRequest = {
                SourceImage: {
                    Bytes: buffer,
                },
                TargetImage: {
                    Bytes: img,
                },
                SimilarityThreshold: 90,
            };

            const response = await this.rekognition.compareFaces(params).promise();
            if (!response.FaceMatches || response.FaceMatches.length === 0) {
                throw new UnauthorizedException('Face not match with NIC');
            }

            const faceMatches = response.FaceMatches.map((data: any) => ({
                position: data.Face.BoundingBox,
                similarity: data.Similarity,
            }));

            if (faceMatches.some((match: any) => match.similarity < 75)) {
                throw new UnauthorizedException('Face similarity below threshold');
            }

            let averageSimilarity = faceMatches.reduce(
                (total, match) => total + match.similarity,
                0,
            );
            averageSimilarity = averageSimilarity / faceMatches.length;

            return { img, confident: averageSimilarity };
        } catch (error) {
            throw new Error(error);
        }
    }
}
