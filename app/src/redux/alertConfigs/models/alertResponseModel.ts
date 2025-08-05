import { BaseModel } from "sjs-base-model";
import { AlertModel } from "./alert";


export default class AlertResponseModel extends BaseModel {
    total = 0;
    alerts = [AlertModel];

    constructor(data: Partial<AlertResponseModel>) {
      super();
      this.update(data);
    }
  }