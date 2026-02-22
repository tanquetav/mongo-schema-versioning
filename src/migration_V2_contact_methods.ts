import { type MongoClient } from 'mongodb';
import { MigrationInteface } from './migration';
import { ContactDbModel } from './contact';
import { DatabaseContactRepository } from './databaseContactRepository';

export class ContactMigrationV2ContactObject implements MigrationInteface<ContactDbModel> {
    shouldApply = (contact: ContactDbModel): boolean => {
        return !contact.schema_version || contact.schema_version < 2;
    };

    static contactCollection = 'contacts';

    applyTransformation = async (
        client: MongoClient,
        collectionName: string,
        input: ContactDbModel
    ): Promise<ContactDbModel> => {
        input.schema_version = 2;

        
        input.contact_methods = {
            // @ts-expect-error Migration
            home: input.home, 
            // @ts-expect-error Migration
            work: input.work
        }

        await client
            .db()
            .collection<ContactDbModel>(collectionName)
            .updateOne(
                { _id: input._id },
                {
                    $set: {
                        schema_version: 2,
                        contact_methods: input.contact_methods,
                    },
                    $unset: {
                        home: 1,
                        work: 1,
                    }
                },
                { upsert: false, ignoreUndefined: true }
            );

        return input;
    };
}
