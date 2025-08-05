import { BaseModel } from "sjs-base-model";

class RuleModel extends BaseModel {
  ruleId = null;

  name = null;

  farmId = null;

  polyhouseId = null;

  conditions = null;

  isActive = null;

  actions = null;

  constructor(data: Partial<RuleModel>) {
    super();
    this.update(data);
  }
}

export default RuleModel;
