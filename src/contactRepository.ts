
import { type Contact } from './contact';

export type ContactRepositoryListInput = {
    match: {
    };
    includeFields?: string[];
    orderBy?:  'name';
};

export interface ContactRepository {
    /**
     * Save the given contact and returns the id of the saved contact.
     * The id is generated and should not be provided.
     */
    save(contact: Contact): Promise<string>;
    /**
     * Get the contact with the given id. Returns undefined if the contact does not exist.
     */
    getById(contactId: string): Promise<Contact | undefined>;
    /**
     * Update the given contact.
     */
    update(contact: Contact): Promise<void>;
    /**
     * List all contacts that match the given criteria.
     */
    listAll(input: ContactRepositoryListInput): Promise<Contact[]>;
}
