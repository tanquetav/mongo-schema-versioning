import {
    MongoRepositoryAdapter,
} from './mongoRepositoryAdapter';
import { type Filter, ObjectId, type Sort } from 'mongodb';

import {
    type ContactRepository,
    type ContactRepositoryListInput,
} from './contactRepository';
import { type ContactDbModel, Contact  } from './contact';
import { MigrationInteface } from './migration';
import { ContactMigrationV2ContactObject } from './migration_V2_contact_methods';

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
            contact_methods: contact.contact_methods
        });

    static readonly mapContactEntityToDbModel = (contact: Contact): ContactDbModel => {
        const data = contact.getData();

        return {
            _id: DatabaseContactRepository.parseObjectId(data.id) ?? new ObjectId(),
            schema_version: data.schema_version,
            name: data.name,
            contact_methods: data.contact_methods
        };
    };
    static migrations: MigrationInteface<ContactDbModel>[] = [
        new ContactMigrationV2ContactObject()
    ];
    upgradeObject = async (contact: ContactDbModel): Promise<{applied:boolean,contact:ContactDbModel}> => {
        let newContact = contact;
        let applied = false;
        for (const mig of DatabaseContactRepository.migrations) {
            if (mig.shouldApply(contact)) {
                newContact = await mig.applyTransformation(
                    await this.getMongoClient(),
                    this.collectionName,
                    newContact
                );
                applied = true;
            }
        }
        return {applied, contact: newContact};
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
        let contact = await client
            .db()
            .collection<ContactDbModel>(this.collectionName)
            .findOne({ _id: new ObjectId(contactId) }, { ignoreUndefined: true });
        if (!contact) return undefined;
        const { applied, contact:newContact } = await this.upgradeObject(contact);
        if (applied) {
            contact = newContact;
        }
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

        const contactsUpgraded = await Promise.all(
            contacts.map(async (c: ContactDbModel): Promise<ContactDbModel> => {
                const { applied, contact } = await this.upgradeObject(c)
                return contact;
            })
        );

        return contactsUpgraded.map(DatabaseContactRepository.mapContactDbModelToEntity)
    };
}
