import connectDB from '../db/db';

const updateWorkflowInstancesWithLogs = (workflowInstances: any) => {
  workflowInstances.forEach((workflowInstance: any) => {
    workflowInstance.workflowInstanceSteps.forEach((step: any) => {
      if (step.workflowInstanceStepLogs) {
        step.workflowInstanceStepLogs.forEach((log: any) => {
          log.stageMoveType = 'FORWARD';
          log.createdDate = log.date;
        });
      }
    });
  });

  return workflowInstances;
};

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runHarvestDateMigration() {
  console.log('starting...');

  const db = await connectDB();
  console.log('db connected...');

  const allWorkflowInstanse = await db
    .collection('WorkflowInstance')
    .find()
    .toArray();

  const workflowInstances: any = [...allWorkflowInstanse];

  const updatedWorkflowInstances =
    updateWorkflowInstancesWithLogs(workflowInstances);

  for (const instance of updatedWorkflowInstances) {
    await db
      .collection('WorkflowInstance')
      .updateOne(
        { _id: instance._id },
        { $set: { workflowInstanceSteps: instance.workflowInstanceSteps } },
      );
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
