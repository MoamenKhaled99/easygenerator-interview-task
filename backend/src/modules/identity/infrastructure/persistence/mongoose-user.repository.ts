import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from '../../domain/user.aggregate';
import { UserId } from '../../domain/value-objects/user-id.vo';
import { Email } from '../../domain/value-objects/email.vo';
import { UserRepository } from '../../domain/user.repository';
import { UserModel } from './user.schema';
import { UserMapper } from './user.mapper';

@Injectable()
export class MongooseUserRepository implements UserRepository {
  constructor(@InjectModel(UserModel.name) private readonly model: Model<UserModel>) {}

  async save(user: User): Promise<void> {
    const doc = UserMapper.toPersistence(user);
    await this.model.updateOne({ _id: doc._id }, { $set: doc }, { upsert: true }).exec();
  }

  async findById(id: UserId): Promise<User | null> {
    const doc = await this.model.findById(id.value).lean<UserModel>().exec();
    return doc ? UserMapper.toDomain(doc) : null;
  }

  async findByEmail(email: Email): Promise<User | null> {
    const doc = await this.model.findOne({ email: email.value }).lean<UserModel>().exec();
    return doc ? UserMapper.toDomain(doc) : null;
  }

  async existsByEmail(email: Email): Promise<boolean> {
    const found = await this.model.exists({ email: email.value }).exec();
    return found !== null;
  }
}
