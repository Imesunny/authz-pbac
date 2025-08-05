// qr.service.ts
import { Injectable } from '@nestjs/common';
import { createHmac } from 'crypto';
import * as QRCode from 'qrcode';
import { ConfigurationService } from '@configuration/configuration.service';

@Injectable()
export class QRService {
  private readonly secretKey =
    'a98ef326532c8145126dfbcc407274c8525495b82a2ffb07745056f40682561d';
  private readonly baseUrl = this.config.app().url + 'onboarding';

  constructor(private readonly config: ConfigurationService) {}

  async generateQRCode(data: {
    bundleId: string;
    deviceIds: string[];
    customerId: string;
  }) {
    const params = new URLSearchParams();

    Object.entries(data).forEach(([key, value]) => {
      params.append(key, value.toString());
    });

    const hash = this.createHash(params);
    params.append('hash', hash);

    const url = `${this.baseUrl}/${data.bundleId}?hash=${hash}`;

    try {
      const qrCodeDataUrl = await QRCode.toDataURL(url);
      return {
        qrCode: qrCodeDataUrl,
        url,
      };
    } catch (error) {
      throw new Error(`QR generation failed: ${error.message}`);
    }
  }

  verifyQRCode(
    hash: string,
    queryParams: { bundleId: string; deviceIds: string[]; customerId: string },
  ) {
    try {
      const params = new URLSearchParams();
      const receivedHash = hash;

      Object.entries(queryParams).forEach(([key, value]) => {
        if (key !== 'hash') {
          params.append(key, value.toString());
        }
      });

      const expectedHash = this.createHash(params);

      if (receivedHash !== expectedHash) {
        return {
          isValid: false,
          error: 'Invalid hash',
        };
      }

      const data = { ...queryParams };

      return {
        isValid: true,
        data,
      };
    } catch (error) {
      return {
        isValid: false,
        error: error.message,
      };
    }
  }

  private createHash(params: URLSearchParams): string {
    const sortedParams = Array.from(params.entries()).sort(([keyA], [keyB]) =>
      keyA.localeCompare(keyB),
    );

    const stringToHash = sortedParams
      .map(([key, value]) => `${key}=${value}`)
      .join('&');

    return createHmac('sha256', this.secretKey)
      .update(stringToHash)
      .digest('hex');
  }
}
