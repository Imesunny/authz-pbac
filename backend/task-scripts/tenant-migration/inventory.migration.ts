import connectDB from '../db/db';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runInventoryMigration() {
  console.log('starting...');

  const db = await connectDB();
  console.log('db connected...');

  const pipeline = [
    {
      $match: {
        farmId: {
          $exists: true,
        },
      },
    },
    {
      $group: {
        _id: '$farmId',
      },
    },
    {
      $lookup: {
        from: 'Farm',
        localField: '_id',
        foreignField: 'farmId',
        as: 'farms',
      },
    },
    {
      $match: {
        'farms.0': {
          $exists: true,
        },
      },
    },
    {
      $project: {
        farmId: '$_id',
        organisationId: {
          $arrayElemAt: ['$farms.organisationId', 0],
        },
      },
    },
  ];

  const docs = await db.collection('Inventory').aggregate(pipeline).toArray();
  for (const farm of docs) {
    await db
      .collection('Inventory')
      .updateMany(
        { farmId: farm.farmId },
        { $set: { organisationId: farm.organisationId } },
      );
  }
}

// INFO: Run inventory migration
// runInventoryMigration().then(()=>{
//   console.log("migration completed")
// }).catch(err => {
//   console.log("error: ", err)
// })
