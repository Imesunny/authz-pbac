import { MongoClient } from 'mongodb';

const connectDB = async () => {
  const client = new MongoClient(
    'mongodb+srv://app:jSX7pmcfu0EqAe3v@growloc-prod.fn5wc.mongodb.net/growloc?retryWrites=true&w=majority&appName=growloc-prod',
  );
  await client.connect();
  return client.db('growloc');
};

export default connectDB;
