import { BaseModel } from "sjs-base-model";

export class FileModel extends BaseModel {
  pathPrefix = null;
  sha256 = null;
  size = null;
  uploadId = null;
  fileName = null;

  constructor(data: Partial<FileModel>) {
    super();
    this.update(data);
  }
}

export class FileSignedUrlModel extends BaseModel {
  signedUrl = null;

  constructor(data: Partial<FileSignedUrlModel>) {
    super();
    this.update(data);
  }
}
