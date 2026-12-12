import { ArrayMaxSize, ArrayUnique, IsArray, IsMongoId } from 'class-validator';

// Remplace toute la liste des assignés ([] = personne)
export class SetAssigneesDto {
  @IsArray() @ArrayMaxSize(20) @ArrayUnique()
  @IsMongoId({ each: true, message: 'Identifiant de personne invalide' })
  assigneeIds: string[];
}