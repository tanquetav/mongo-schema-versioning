import {
    MongoRepositoryAdapter,
} from './mongoRepositoryAdapter';
import { type Filter, ObjectId, type Sort } from 'mongodb';

import {
    type ContactRepository,
    type ContactRepositoryListInput,
} from './contactRepository';
import { type ContactDbModel, Contact  } from './contact';

export class DatabaseContactRepository extends MongoRepositoryAdapter implements ContactRepository {
    private readonly collectionName: string;

    constructor(
        private readonly deps: {
            /**
             * The name of the collection to use in the database. Defaults to 'contacts'.
             */
            readonly collectionName?: string;
        }
    ) {
        super();
        this.collectionName = deps.collectionName ?? 'contacts';
    }

    static readonly mapContactDbModelToEntity = (contact: ContactDbModel): Contact =>
        new Contact({
            id: contact._id.toHexString(),
            schema_version: contact.schema_version,
            name: contact.name,
            home: contact.home,
            work: contact.work,
        });

    static readonly mapContactEntityToDbModel = (contact: Contact): ContactDbModel => {
        const data = contact.getData();

        return {
            _id: DatabaseContactRepository.parseObjectId(data.id) ?? new ObjectId(),
            schema_version: data.schema_version,
            name: data.name,
            home: data.home,
            work: data.work,
        };
    };

    save = async (contact: Contact): Promise<string> => {
        const client = await this.getMongoClient();
        const newContact = await client
            .db()
            .collection<ContactDbModel>(this.collectionName)
            .insertOne(DatabaseContactRepository.mapContactEntityToDbModel(contact), {
                ignoreUndefined: true,
            });
        return newContact.insertedId.toJSON();
    };

    getById = async (contactId: string): Promise<Contact | undefined> => {
        if (!ObjectId.isValid(contactId)) return undefined;

        const client = await this.getMongoClient();
        const contact = await client
            .db()
            .collection<ContactDbModel>(this.collectionName)
            .findOne({ _id: new ObjectId(contactId) }, { ignoreUndefined: true });
        if (!contact) return undefined;
        return DatabaseContactRepository.mapContactDbModelToEntity(contact);
    };

    update = async (contact: Contact): Promise<void> => {
        const client = await this.getMongoClient();
        await client
            .db()
            .collection<ContactDbModel>(this.collectionName)
            .updateOne(
                { _id: new ObjectId(contact.getData().id) },
                { $set: DatabaseContactRepository.mapContactEntityToDbModel(contact) },
                { upsert: false, ignoreUndefined: true }
            );
    };

    listAll = async (input: ContactRepositoryListInput): Promise<Contact[]> => {
        const filter: Filter<ContactDbModel> = {
        };

        const client = await this.getMongoClient();
        const collection = client.db().collection<ContactDbModel>(this.collectionName);

        const contacts = await collection
            .find(filter, { ignoreUndefined: true })
            .toArray();

        return contacts.map(DatabaseContactRepository.mapContactDbModelToEntity)
    };
}
