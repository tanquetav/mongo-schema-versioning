import { type ObjectId } from 'mongodb';

export interface ContactDbModel {
    _id: ObjectId;
    schema_version: number;
    name: string;
    contact_methods: {
        home?: string;
        work?: string;
    }
}
export interface ContactData {
    id: string;
    schema_version: number;
    name: string;
    contact_methods: {
        home?: string;
        work?: string;
    }
 }
export class Contact {
    private data: ContactData;
    public constructor(data: ContactData) {
        this.data = data;
    }
    public getData() {
        return this.data;
    }
}
