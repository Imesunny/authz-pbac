import connectDB from '../db/db';

// eslint-disable-next-line @typescript-eslint/no-unused-vars
async function runGpioMigration() {
  console.log('starting...');

  const db = await connectDB();
  console.log('db connected...');

  const documentsBefore = await db.collection('Control').find().toArray();

  let updatedControls: any = [...documentsBefore];

  updatedControls = updatedControls.map((control: any) => {
    if (control.gpio && typeof control.gpio === 'string') {
      if (control.gpio.match(/^gpio\d+$/i)) {
        return control;
      }

      const updatedGpio = control.gpio.toLowerCase().replace(/\s+/g, '');

      return {
        ...control,
        gpio: updatedGpio,
      };
    }
    return control;
  });

  for (const control of updatedControls) {
    await db
      .collection('Control')
      .updateOne({ _id: control._id }, { $set: { gpio: control.gpio } });
  }
}

// INFO: Run Harvest date migration
runGpioMigration()
  .then(() => {
    console.log('migration completed');
  })
  .catch((err) => {
    console.log('error: ', err);
  });
