import { BadRequestException, Injectable, PipeTransform } from '@nestjs/common';
import { isMongoId } from 'class-validator';
import { Types } from 'mongoose';

export const oid = (id: string) => new Types.ObjectId(id);

@Injectable()
export class ParseObjectIdPipe implements PipeTransform<string, string> {
  transform(value: string) {
    if (!isMongoId(value)) throw new BadRequestException('Identifiant invalide');
    return value;
  }
}