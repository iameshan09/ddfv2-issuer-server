import { Type } from 'class-transformer';
import { IsNotEmpty, ValidateNested } from 'class-validator';
import Font from './font.dto';
import DocTemplatePageBasicComponent from './doc-template-page-basic-component.dto';

class DocTemplatePageTextComponent extends DocTemplatePageBasicComponent {
  @ValidateNested()
  @Type(() => Font)
  @IsNotEmpty()
  font: Font;
}

export default DocTemplatePageTextComponent;
