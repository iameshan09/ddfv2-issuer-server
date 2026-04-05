import { Transform, Type } from 'class-transformer';
import {
  IsArray,
  IsNotEmpty,
  IsNumber,
  IsString,
  ValidateIf,
  ValidateNested,
} from 'class-validator';
import { IsUniqueWhenDefined } from 'src/common/decorators/validators/unique-when-defined-array-constraints';
import DimensionsDto from 'src/common/dtos/dimensions.dto';
import DocTemplatePageImageComponent from './doc-template-page-image-component.dto';
import { transformToNumber } from 'src/utils/transformer.utils';
import DocTemplatePageTextComponent from './doc-template-page-text-component.dto';

class DocTemplatePage {
  @IsNotEmpty()
  @IsNumber()
  @Transform(transformToNumber)
  no: number;

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocTemplatePageImageComponent)
  @IsNotEmpty()
  image_components: DocTemplatePageImageComponent[];

  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => DocTemplatePageTextComponent)
  @IsNotEmpty()
  text_components: DocTemplatePageTextComponent[];

  @ValidateNested()
  @Type(() => DimensionsDto)
  @IsNotEmpty()
  @ValidateIf(
    (o) =>
      (Array.isArray(o.image_components) && o.image_components.length) ||
      (Array.isArray(o.text_components) && o.text_components.length),
  )
  resized_dimensions?: DimensionsDto;
}

export default DocTemplatePage;
