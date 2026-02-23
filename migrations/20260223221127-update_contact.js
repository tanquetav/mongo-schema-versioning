/**
 * @param db {import('mongodb').Db}
 * @param client {import('mongodb').MongoClient}
 * @returns {Promise<void>}
 */
export const up = async (db, client) => {
  // TODO write your migration here.
  // See https://github.com/seppevs/migrate-mongo/#creating-a-new-migration-script
  // Example:
  // await db.collection('albums').updateOne({artist: 'The Beatles'}, {$set: {blacklisted: true}});
  await db.collection("contacts").aggregate([
    {
      $set: {
        contact_methods: { home: "$home", work: "$work" }, "schema_version": 2,
      },
    },
    {
       $unset: [ "home", "work" ],
    },
    { $out: "contacts" },
  ]).toArray();
};

/**
 * @param db {import('mongodb').Db}
 * @param client {import('mongodb').MongoClient}
 * @returns {Promise<void>}
 */
export const down = async (db, client) => {
  // TODO write the statements to rollback your migration (if possible)
  // Example:
  // await db.collection('albums').updateOne({artist: 'The Beatles'}, {$set: {blacklisted: false}});
  await db.collection("contacts").aggregate([
    {
      $set: { home: "$contact_methods.home", work: "$contact_methods.work", "schema_version": 1 },
    },
    {
      $unset: [ "contact_methods"] ,
    },
    { $out: "contacts" },
  ]).toArray();
};
