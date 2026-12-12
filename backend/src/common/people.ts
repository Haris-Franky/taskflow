import { Model, Types } from 'mongoose';
import { User } from '../schemas/user.schema';

export interface Person {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
}

export async function loadPeople(userModel: Model<User>, ids: Types.ObjectId[]) {
  const unique = [...new Set(ids.map(String))];
  const users = await userModel.find({ _id: { $in: unique } }).select('firstName lastName email');
  return new Map<string, Person>(
    users.map((u) => [
      u.id as string,
      { id: u.id as string, firstName: u.firstName, lastName: u.lastName, email: u.email },
    ]),
  );
}