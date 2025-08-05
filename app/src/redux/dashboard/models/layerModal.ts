import { BaseModel } from "sjs-base-model";

class LayerModal extends BaseModel {
  std = null;

  p25 = null;

  num = null;

  min = null;

  max = null;

  median = null;

  p75 = null;

  mean = null;

  constructor(data: Partial<LayerModal>) {
    super();
    this.update(data);
  }
}

export default LayerModal;
