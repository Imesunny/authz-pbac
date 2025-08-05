import { Test, TestingModule } from '@nestjs/testing';
import { FileService } from '@sensor/file.service';
import * as path from 'path';
import * as fs from 'fs';

describe('FileService', () => {
  let fileService: FileService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      imports: [],
      providers: [FileService],
    }).compile();

    fileService = module.get<FileService>(FileService);
  });

  afterAll(() => {
    const zipPath: string = path.join(__dirname, './../../temp', 'sample.zip');
    const filePath: string = path.join(__dirname, './../../temp', 'sample.zip');

    if (fs.existsSync(filePath)) {
      fileService.deleteFile(filePath);
    }
    if (fs.existsSync(zipPath)) {
      fileService.deleteFile(filePath);
    }
  });

  it('should be defined', () => {
    expect(fileService).toBeDefined();
  });

  describe('createFile', () => {
    it('create a file', async () => {
      const filePath: string = path.join(
        __dirname,
        './../../temp',
        'sample.json',
      );

      const content = JSON.stringify({ name: 'Nest Developer' }) + '\n';
      expect(await fileService.createFile(filePath, content)).toBe(undefined);
    });

    it('create a file with invalid path', async () => {
      const filePath: string = path.join(
        __dirname,
        './../../temp/sensor',
        'sample.json',
      );

      const content = JSON.stringify({ name: 'Nest Developer' }) + '\n';
      await expect(fileService.createFile(filePath, content)).rejects.toThrow(
        `failed to create file at ${filePath}`,
      );
    });
  });

  describe('appendContentToFile', () => {
    it('append content to a file', async () => {
      const filePath: string = path.join(
        __dirname,
        './../../temp',
        'sample.json',
      );

      const prevFileSize = fileService.calculateFileSize(filePath);

      const content = JSON.stringify([
        { name: 'denojs', vesion: '1.0.1' },
        { name: 'nodejs', vesion: '1.0.1' },
        { name: 'bunjs', vesion: '1.0.1' },
      ]);

      await fileService.appendContentToFile(filePath, content);

      const newFileSize = fileService.calculateFileSize(filePath);
      expect(newFileSize).toBeGreaterThan(prevFileSize);
    });

    it('append content to a invalid file', async () => {
      const filePath: string = path.join(
        __dirname,
        './../../sensor-iot-data/sensor',
        'sample.json',
      );

      const content = JSON.stringify([
        { name: 'denojs', vesion: '1.0.1' },
        { name: 'nodejs', vesion: '1.0.1' },
        { name: 'bunjs', vesion: '1.0.1' },
      ]);

      await expect(
        fileService.appendContentToFile(filePath, content),
      ).rejects.toThrow(`error during appending content to file: ${filePath}`);
    });
  });

  describe('archiveFile', () => {
    it('archive the file', async () => {
      const sourcePath = path.join(__dirname, './../../temp', 'sample.json');
      const destPath = path.join(
        __dirname,
        './../../sensor-iot-data',
        'sample.zip',
      );

      await fileService.archiveFile(destPath, sourcePath);
      const isFileFound = fs.existsSync(destPath);

      expect(isFileFound).toBe(true);
    });

    it('archive the file with invalid path', async () => {
      const sourcePath = path.join(
        __dirname,
        './../../sensor-iot-data/sensor',
        'sample.json',
      );

      const destPath = path.join(
        __dirname,
        './../../sensor-iot-data',
        'sample.zip',
      );

      await expect(
        fileService.archiveFile(destPath, sourcePath),
      ).rejects.toThrow(`invalid source path provided: ${sourcePath}`);
    });
  });

  describe('deleteFile', () => {
    it('delete a file', async () => {
      const filePath: string = path.join(
        __dirname,
        './../../temp',
        'sample.zip',
      );

      expect(await fileService.deleteFile(filePath)).toBe(undefined);
    });
  });
});
