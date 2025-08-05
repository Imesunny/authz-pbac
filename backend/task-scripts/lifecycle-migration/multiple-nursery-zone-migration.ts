import connectDB from '../db/db';

const updateWorkflowInstancesWithLogs = (
  workflowInstances: any,
  nurseries: any,
  zones: any,
) => {
  workflowInstances.forEach((workflowInstance: any) => {
    workflowInstance.workflowInstanceSteps.forEach((step: any) => {
      // Handle nurseryId replacement with nurseries array
      if (step.nurseryId) {
        const nursery = nurseries.find(
          (n: any) => n.nurseryId === step.nurseryId,
        );
        step.nurseries = [
          {
            nurseryId: step.nurseryId,
            name: nursery ? nursery.name : 'Unknown Nursery',
            qty: step.qty,
          },
        ];
      }

      // Handle zoneId replacement with zones array
      if (step.zoneId) {
        const zone = zones.find((z: any) => z.zoneId === step.zoneId);
        step.zones = [
          {
            zoneId: step.zoneId,
            name: zone ? zone.name : 'Unknown Zone',
            qty: step.qty,
          },
        ];
      }

      delete step.nurseryId;
      delete step.zoneId;

      // Now, update workflowInstanceStepLogs to include nurseryId and zoneId
      if (step.workflowInstanceStepLogs) {
        step.workflowInstanceStepLogs.forEach((log: any) => {
          // If the step has a nurseryId, add it to the log
          if (step.nurseries && step.nurseries.length > 0) {
            log.nurseryId = step.nurseries[0].nurseryId;
            log.zoneId = null;
          }

          // If the step has a zoneId, add it to the log
          if (step.zones && step.zones.length > 0) {
            log.zoneId = step.zones[0].zoneId;
            log.nurseryId = null;
          }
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

  const allFarms = await db.collection('Farm').find().toArray();
  const allWorkflowInstanse = await db
    .collection('WorkflowInstance')
    .find()
    .toArray();

  const workflowInstances: any = [...allWorkflowInstanse];

  const { zones, nurseries } = allFarms.reduce(
    (acc: any, farm) => {
      if (farm.polyhouses && farm.polyhouses.length > 0) {
        farm.polyhouses.forEach((polyhouse: any) => {
          if (polyhouse.zones && polyhouse.zones.length > 0) {
            acc.zones.push(...polyhouse.zones);
          }
          if (polyhouse.nurseries && polyhouse.nurseries.length > 0) {
            acc.nurseries.push(...polyhouse.nurseries);
          }
        });
      }
      return acc;
    },
    { zones: [], nurseries: [] },
  );

  const updatedWorkflowInstances = updateWorkflowInstancesWithLogs(
    workflowInstances,
    nurseries,
    zones,
  );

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
