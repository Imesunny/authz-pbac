import connectDB from '../db/db';

const sensorIdsToUpdate = [
  'snad561fd7',
  'snad561fd8',
  'snad561ff5',
  'snad561gd8',
];

function estimateVWC(rhPercent: number): number {
  const thetaS = 0.45;
  const lambda = 4;

  if (rhPercent < 0 || rhPercent > 100) {
    throw new Error('Relative Humidity must be between 0 and 100');
  }

  const rhFraction = rhPercent / 100;
  const vwc = thetaS * Math.pow(rhFraction, 1 / lambda);
  return parseFloat((vwc * 100).toFixed(2)); // convert to percentage
}

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runSoilHumidVWCUpdate() {
  console.log('Starting VWC conversion...');

  const db = await connectDB();
  console.log('DB connected...');

  const documentsBefore = await db
    .collection('dummyForUpdate')
    .find({
      sensorId: { $in: sensorIdsToUpdate },
      'data.parameterId': 'PMSOILHUMID',
    })
    .toArray();

  let updatedDocs = [...documentsBefore];

  console.log(`Found ${updatedDocs.length} documents to update.`);
  console.log('updatedDocs: ', updatedDocs[0]);

  updatedDocs = updatedDocs.map((doc: any) => {
    const newData = doc.data.map((param: any) => {
      if (param.parameterId === 'PMSOILHUMID') {
        return {
          ...param,
          value: estimateVWC(param.value),
        };
      }
      return param;
    });

    return { ...doc, data: newData };
  });

  console.log(`Found ${updatedDocs.length} update.`);
  console.log('updatedDocs: ', updatedDocs[0]);
  for (const doc of updatedDocs) {
    await db
      .collection('dummyForUpdate')
      .updateOne({ _id: doc._id }, { $set: { data: doc.data } });
    console.log(`Updated: ${doc._id}`);
  }

  console.log('VWC update completed.');
}

// Run the VWC update
runSoilHumidVWCUpdate()
  .then(() => console.log('All done.'))
  .catch((err) => console.error('Error during migration:', err));
