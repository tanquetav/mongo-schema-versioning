import { type MongoClient } from 'mongodb';

export interface MigrationInteface<T extends object> {
    shouldApply: (input: T) => boolean;
    applyTransformation: (repository: MongoClient, collectionName: string, input: T) => Promise<T>;
}
