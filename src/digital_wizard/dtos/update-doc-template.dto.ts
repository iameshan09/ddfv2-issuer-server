import { Type } from 'class-transformer';
import { IsArray, IsNotEmpty, ValidateNested } from 'class-validator';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import DocTemplatePage from './doc-template-page.dto';

class UpdateDocTemplateDto {
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocTemplatePage)
  @IsNotEmpty()
  @IsUniqueWhenDefined('no')
  pages: DocTemplatePage[];
}

export default UpdateDocTemplateDto;
