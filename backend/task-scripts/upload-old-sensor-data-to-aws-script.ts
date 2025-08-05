/* eslint-disable */
import { MongoClient, Db } from 'mongodb';
import * as path from 'path';
import * as fs from 'fs';
import * as archiver from 'archiver';
import { Logger } from '@nestjs/common';
import * as AWS from 'aws-sdk';

const connectDB = async () => {
  const client = new MongoClient(
    'mongodb+srv://service:HzEOdtHswaJ1ovMO@api-server-db.nx4rcgc.mongodb.net/growloc',
  );
  await client.connect();
  return client.db('growloc');
};

const readDBCollection = async (
  db: Db,
  collection: string,
  config = { skip: 0, limit: 10 },
) => {
  return await db
    .collection(collection)
    .find({ createdOn: { $exists: true } })
    .skip(config.skip)
    .limit(config.limit)
    .toArray();
};

interface Months {
  [key: number]: string;
}

const Months: Months = {
  0: 'jan',
  1: 'feb',
  2: 'march',
  3: 'april',
  4: 'may',
  5: 'june',
  6: 'july',
  7: 'aug',
  8: 'sept',
  9: 'oct',
  10: 'nov',
  11: 'dec',
};

const timeStamp = Date.now();

async function exportOldSensorDataToLocalFile() {
  try {
    const db = await connectDB();
    let hasRecords = true;
    let skip = 0;
    const limit = 10000;

    while (hasRecords) {
      console.log('skip: ', skip);

      const data = await readDBCollection(db, 'SensorData', {
        skip: skip,
        limit: limit,
      });
      const length = data.length;
      if (length === 0) {
        hasRecords = false;
      }

      for (let i = 0; i < length; i++) {
        const date = new Date(data[i]['createdOn'].toString());
        const year = date.getFullYear();
        const month = date.getMonth();
        const monthName = Months[month];

        const dirPath = path.join(__dirname, year.toString());

        if (!fs.existsSync(dirPath)) {
          fs.mkdirSync(dirPath);
        }

        const filePath = path.join(
          dirPath,
          monthName + '_' + timeStamp.toString() + '.txt',
        );
        if (!fs.existsSync(filePath)) {
          fs.writeFile(filePath, '', (err) => {
            if (err) {
              console.log('error found', err);
              throw err;
            }
          });
        }

        data[i]['createdOn'] = { $date: data[i]['createdOn'] };

        const content = JSON.stringify(data[i]) + '\n';
        fs.appendFile(filePath, content, (err) => {
          if (err) {
            console.log('error found', err);
            throw err;
          }
        });
      }
      skip = skip + 10000;
    }
  } catch (error) {
    console.error('error in script execution:', error);
  }
}

async function zipData() {
  const dirList = getDirList(__dirname);

  for (const dirName of dirList) {
    const dirPath = path.join(__dirname, dirName);
    const dirFiles = fs.readdirSync(dirPath);

    for (const file of dirFiles) {
      const filePath = path.join(dirPath, file);

      const fileBaseName = path.parse(filePath).name;
      const zipArchivePath = path.join(dirPath, fileBaseName + '.zip');
      const zipSourcePath = path.join(dirPath, fileBaseName + '.txt');

      await archiveFile(zipArchivePath, zipSourcePath);
    }
  }

  console.log('file archived');
}

async function archiveFile(filePath: string, sourcePath: string) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(filePath);
    const archive = archiver('zip', {
      zlib: { level: 9 }, // Set the compression level
    });

    output.on('close', () => {
      Logger.log(`${filePath} has archived`);
      resolve(filePath);
    });

    archive.on('warning', (err: any) => {
      if (err.code === 'ENOENT') {
        Logger.error(`invalid source path for zip creation`, err);
        reject(new Error(`invalid source path provided: ${sourcePath}`));
      } else {
        reject(err);
      }
    });

    archive.on('error', (err: any) => {
      console.log('error during zip creation', err);
      reject(err);
    });

    archive.pipe(output);
    archive.file(sourcePath, { name: path.basename(sourcePath) });
    archive.finalize();
  });
}

function getDirList(directoryPath: string): string[] {
  const dirList = [];
  const files = fs.readdirSync(directoryPath);
  for (const file of files) {
    if (fs.statSync(path.join(__dirname, file)).isDirectory()) {
      dirList.push(file);
    }
  }

  return dirList;
}

async function uploadZipFilesToS3() {
  const dirList = getDirList(__dirname);

  for (const dirName of dirList) {
    const dirPath = path.join(__dirname, dirName);
    let dirFiles = fs.readdirSync(dirPath);

    for (const file of dirFiles) {
      const filePath = path.join(dirPath, file);
      const details = path.parse(filePath);
      if (details.ext === '.zip') {
        const keyPrefix = `${dirName}/${details.name.split('_')[0]}/${
          details.base
        }`;
        await uploadFileToS3(filePath, keyPrefix);
      }
    }
  }
}

async function clearScriptDirectory() {
  const dirList = getDirList(__dirname);

  for (const dirName of dirList) {
    const dirPath = path.join(__dirname, dirName);
    let dirFiles = fs.readdirSync(dirPath);

    for (const file of dirFiles) {
      const filePath = path.join(dirPath, file);

      fs.unlink(filePath, (err) => {
        if (err) {
          console.log('error during deleting file: ', err);
          console.log('file: ', filePath);
        }
      });
    }

    fs.rmdir(dirPath, (err) => {
      if (err) console.log('error in deletion of directory');
    });
  }
}

async function uploadFileToS3(filePath: string, keyPrefix: string) {
  const s3PutObject = {
    Bucket: 'dev-iotsensordata',
    Key: keyPrefix,
    Body: fs.createReadStream(filePath),
  };

  const s3 = new AWS.S3();
  const upload = s3.upload(s3PutObject);

  await upload.promise();
}

// Run Script
async function RunScript() {
  // await exportOldSensorDataToLocalFile()
  // console.log("all data exported")
  //
  // await zipData()
  // console.log("all data file zipped")
  //
  // await uploadZipFilesToS3()
  // console.log("data uploaded to s3")
  //
  // await clearScriptDirectory()
  // console.log("directory got cleared")
}

RunScript()
  .then(() => console.log)
  .catch((err) => {
    console.log(err);
  });
