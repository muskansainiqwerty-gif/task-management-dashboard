import { Injectable, Logger, ServiceUnavailableException } from '@nestjs/common';
import { HttpService } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { catchError, firstValueFrom, timeout } from 'rxjs';
import { AxiosError } from 'axios';

export interface ExternalUser {
  id: number;
  name: string;
  email: string;
  company?: { name: string };
}

const CACHE_TTL_MS = 60_000;
const REQUEST_TIMEOUT_MS = 5_000;

@Injectable()
export class ExternalService {
  private readonly logger = new Logger(ExternalService.name);
  private cache: { data: ExternalUser[]; expiresAt: number } | null = null;

  constructor(
    private readonly httpService: HttpService,
    private readonly configService: ConfigService,
  ) {}

  async getUsers(): Promise<ExternalUser[]> {
    if (this.cache && this.cache.expiresAt > Date.now()) {
      return this.cache.data;
    }

    const baseUrl = this.configService.get<string>('EXTERNAL_API_BASE_URL');
    const { data } = await firstValueFrom(
      this.httpService.get<ExternalUser[]>(`${baseUrl}/users`).pipe(
        timeout(REQUEST_TIMEOUT_MS),
        catchError((error: AxiosError | Error) => {
          this.logger.error(`External API request failed: ${error.message}`);
          throw new ServiceUnavailableException(
            'Unable to reach the external directory service right now. Please try again shortly.',
          );
        }),
      ),
    );

    this.cache = { data, expiresAt: Date.now() + CACHE_TTL_MS };
    return data;
  }
}
