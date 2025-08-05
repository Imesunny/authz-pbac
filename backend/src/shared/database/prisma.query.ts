import {
  FindOneQueryBuild,
  FindQueryBuild,
} from '@database/prisma.find.builder';
import { DeleteOneBuild } from '@database/prisma.delete.builder';
import {
  UpdateByIdBuild,
  UpdateOneBuild,
} from '@database/prisma.update.builder';
import {
  CreateManyQueryBuild,
  CreateOneQueryBuild,
} from '@database/prisma.create.builder';
import { AggregateBuild } from '@database/prisma.aggregate.builder';

export class QueryBuilder {
  FindBuilder(): FindQueryBuild {
    return new FindQueryBuild();
  }

  DeleteOneBuilder(): DeleteOneBuild {
    return new DeleteOneBuild();
  }

  FindOneBuilder(): FindOneQueryBuild {
    return new FindOneQueryBuild();
  }

  UpdateOneBuilder(): UpdateOneBuild {
    return new UpdateOneBuild();
  }

  UpdateByIdBuilder(): UpdateByIdBuild {
    return new UpdateByIdBuild();
  }

  CreateBuilder(): CreateOneQueryBuild {
    return new CreateOneQueryBuild();
  }

  CreateManyBuilder(): CreateManyQueryBuild {
    return new CreateManyQueryBuild();
  }

  Aggregate(): AggregateBuild {
    return new AggregateBuild();
  }
}
