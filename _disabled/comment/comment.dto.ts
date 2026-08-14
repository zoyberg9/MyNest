import { IsString, isUUID, IsUUID, Length } from 'class-validator';

export class CreateCommentDto {
    
  @IsUUID('4')
  articleId!: string;

  @IsString()
  @Length(1, 1000)
  content!: string;
}


