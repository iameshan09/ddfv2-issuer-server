import IsCustomString from 'src/common/decorators/validators/is-custom-string';

class CreateDocCategoryDto {
  @IsCustomString()
  name: string;
}

export default CreateDocCategoryDto;
