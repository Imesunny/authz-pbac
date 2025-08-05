import { readFileSync } from 'fs';
import * as yaml from 'js-yaml';
import { join, resolve } from 'path';
import { InternalServerErrorException, Logger } from '@nestjs/common';

export default () => {
  let stage = process.env.STAGE;
  if (!stage) {
    Logger.error(
      `Failed to run Growloc service, set env var STAGE`,
      'Configuration',
    );
    throw new InternalServerErrorException(
      'environment variable STAGE is not set',
    );
  }
  stage = stage.trim();
  if (stage != 'local' && stage != 'dev' && stage != 'prod') {
    Logger.error(`${stage} is not a valid STAGE config`, 'Configuration');

    throw new InternalServerErrorException('invalid stage');
  }

  Logger.log(
    `Running Growloc service on: ${stage} environment`,
    'Configuration',
  );

  return yaml.load(
    readFileSync(
      join(resolve(__dirname, '../../../config/'), `config.${stage}.yaml`),
      'utf8',
    ),
  ) as Record<string, any>;
};
