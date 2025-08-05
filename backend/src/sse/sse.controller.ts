import { Controller, Sse, MessageEvent } from '@nestjs/common';
import { Observable } from 'rxjs';
import { SseService } from '@sse/sse.service';
import { SetMetadata } from '@nestjs/common';
import { Public } from '@auth/decorators/public.decorator';

const AllowUnauthorizedRequest = () =>
  SetMetadata('allowUnauthorizedRequest', true);
const AllowWithoutOrganisationIdHeaderRequest = () =>
  SetMetadata('allowWithoutOrganisationIdHeaderRequest', true);

@Controller('sse')
export class SseController {
  constructor(private readonly sseService: SseService) {}

  @Sse()
  @Public()
  @AllowUnauthorizedRequest()
  @AllowWithoutOrganisationIdHeaderRequest()
  sse(): Observable<MessageEvent> {
    return this.sseService.sse();
  }
}
