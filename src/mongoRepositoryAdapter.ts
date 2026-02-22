import dotenv from 'dotenv';
import { MongoClient, ObjectId } from 'mongodb';

dotenv.config()

type ParseObjectIdResponse<T> = T extends string
    ? ObjectId
    : T extends null
      ? null
      : T extends undefined
        ? undefined
        : never;

export abstract class MongoRepositoryAdapter {

    constructor(
    ) {}
    /**
     * Function that helps to parse an id to an ObjectId with type safety.
     *
     * @param id The id to parse.
     * @returns The parsed id as an ObjectId, null or undefined depending on the input.
     */
    static readonly parseObjectId = <T extends string | null | undefined>(
        id: T
    ): ParseObjectIdResponse<T> => {
        if (id === null) return null as ParseObjectIdResponse<T>;
        if (id === undefined) return undefined as ParseObjectIdResponse<T>;
        return new ObjectId(id) as ParseObjectIdResponse<T>;
    };
    protected getMongoClient = async (
        databaseUrlSecretKey?: string | null
    ): Promise<MongoClient> => {
        const databaseUrl = process.env.DATABASE_URL!;
        const client = new MongoClient(databaseUrl);
        return client;
    };
}
