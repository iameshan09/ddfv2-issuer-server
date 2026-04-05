import { Module } from '@nestjs/common';
import { DocCategoryService } from './doc-category.service';
import { DocCategoryController } from './doc-category.controller';

@Module({
  controllers: [DocCategoryController],
  providers: [DocCategoryService],
})
export class DocCategoryModule {}
