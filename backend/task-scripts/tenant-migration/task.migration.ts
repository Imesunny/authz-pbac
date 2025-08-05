import connectDB from '../db/db';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runTaskMigration() {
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

  const docs = await db.collection('Task').aggregate(pipeline).toArray();
  for (const task of docs) {
    await db
      .collection('Task')
      .updateMany(
        { farmId: task.farmId },
        { $set: { organisationId: task.organisationId } },
      );
  }
}

// INFO: Run task migration
// runTaskMigration().then(()=>{
//   console.log("migration completed")
// }).catch(err => {
//   console.log("error: ", err)
// })
