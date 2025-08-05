import {
  CreateOneQueryBuild,
  CreateManyQueryBuild,
} from './mongoose.create.builder';
import { DeleteOneBuild } from './mongoose.delete.builder';
import { FindOneQueryBuild, FindQueryBuild } from './mongoose.find.builder';
import { UpdateOneBuild, UpdateByIdBuild } from './mongoose.update.builder';

export class QueryBuilder {
  findBuilder(): FindQueryBuild {
    return new FindQueryBuild();
  }

  deleteOneBuilder(): DeleteOneBuild {
    return new DeleteOneBuild();
  }

  deleteManyBuilder(): DeleteOneBuild {
    return new DeleteOneBuild();
  }
  findOneBuilder(): FindOneQueryBuild {
    return new FindOneQueryBuild();
  }

  updateOneBuilder(): UpdateOneBuild {
    return new UpdateOneBuild();
  }

  updateByIdBuilder(): UpdateByIdBuild {
    return new UpdateByIdBuild();
  }

  createBuilder(): CreateOneQueryBuild {
    return new CreateOneQueryBuild();
  }

  createManyBuilder(): CreateManyQueryBuild {
    return new CreateManyQueryBuild();
  }
}
