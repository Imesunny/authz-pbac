import connectDB from '../db/db';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runHarvestDateMigration() {
  console.log('starting...');

  const db = await connectDB();
  console.log('db connected...');

  const documentsBefore = await db
    .collection('WorkflowInstance')
    .find({
      'batches.harvestDate': { $exists: false },
    })
    .toArray();

  let updatedWorkflowInstances: any = [...documentsBefore];

  updatedWorkflowInstances = updatedWorkflowInstances.map(
    (workflowInstance: any) => {
      if (workflowInstance?.batches && workflowInstance?.batches.length > 0) {
        return {
          ...workflowInstance,
          batches: workflowInstance.batches.map((batch: any) => {
            if (!batch.harvestDate) {
              return { ...batch, harvestDate: batch.createdDate };
            }
            return batch;
          }),
        };
      } else {
        return workflowInstance;
      }
    },
  );

  for (const instance of updatedWorkflowInstances) {
    if (instance.batches && instance?.batches.length > 0) {
      await db
        .collection('WorkflowInstance')
        .updateOne(
          { _id: instance._id },
          { $set: { batches: instance.batches } },
        );
    }
  }
}

// INFO: Run Harvest date migration
runHarvestDateMigration()
  .then(() => {
    console.log('migration completed');
  })
  .catch((err) => {
    console.log('error: ', err);
  });
