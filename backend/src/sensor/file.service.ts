import { Injectable } from '@nestjs/common';
import * as fs from 'fs';
import * as path from 'path';
import * as util from 'util';
import * as archiver from 'archiver';
import { LoggerService } from '@shared/logger/logger';

@Injectable()
export class FileService {
  private writeFile = util.promisify(fs.writeFile);
  private unlink = util.promisify(fs.unlink);
  private appendFile = util.promisify(fs.appendFile);
  private logger = new LoggerService(FileService.name);

  async createFile(filePath: string, content: string): Promise<void> {
    try {
      await this.writeFile(filePath, content, 'utf8');
    } catch (error) {
      this.logger.Error(`failed to create file at ${filePath}`, error);

      throw new Error(`failed to create file at ${filePath}`);
    }
  }

  async deleteFile(filePath: string): Promise<void> {
    try {
      await this.unlink(filePath);
      this.logger.Log(`file deleted at ${filePath}`);
    } catch (error) {
      this.logger.Error(`failed to delete file at ${filePath}`, error);

      throw new Error(`failed to delete file at ${filePath}`);
    }
  }

  calculateFileSize(filePath: string) {
    return fs.statSync(filePath).size;
  }

  async appendContentToFile(filePath: string, content: string) {
    try {
      await this.appendFile(filePath, content);
      this.logger.Log(`content has appended to file: ${filePath}`);
    } catch (error) {
      this.logger.Error('error appending to file:', error);

      throw new Error(`error during appending content to file: ${filePath}`);
    }
  }

  async archiveFile(destinationPath: string, sourcePath: string) {
    return new Promise((resolve, reject) => {
      const zipOutPutPath = fs.createWriteStream(destinationPath);
      const archive: archiver.Archiver = archiver('zip', {
        zlib: { level: 9 }, // Set the compression level
      });

      zipOutPutPath.on('close', () => {
        this.logger.Log(`${destinationPath} has archived`);
        resolve(destinationPath);
      });

      archive.on('warning', (err: any) => {
        if (err.code === 'ENOENT') {
          this.logger.Error(`invalid source path for zip creation`, err);
          reject(new Error(`invalid source path provided: ${sourcePath}`));
        } else {
          reject(err);
        }
      });

      archive.on('error', (err: any) => {
        this.logger.Log('error during zip creation', err);
        reject(err);
      });

      archive.pipe(zipOutPutPath);
      archive.file(sourcePath, { name: path.basename(sourcePath) });
      archive.finalize();
    });
  }

  getFileBaseName(filePath: string): string {
    return path.parse(filePath).name;
  }
}
