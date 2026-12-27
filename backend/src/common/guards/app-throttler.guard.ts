import { ExecutionContext, Inject, Injectable, Optional } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ThrottlerGuard, type ThrottlerLimitDetail } from '@nestjs/throttler';
import type { Request, Response } from 'express';
import { trackByIp } from '../throttler/throttle-trackers';

function waitText(seconds: number): string {
  if (seconds > 90) return `${Math.ceil(seconds / 60)} minutes`;
  return seconds === 1 ? '1 second' : `${seconds} seconds`;
}

@Injectable()
export class AppThrottlerGuard extends ThrottlerGuard {
  @Optional()
  @Inject(JwtService)
  private readonly jwt?: JwtService;

  /**
   * Signed-in requests count per user, others per address. This guard runs before
   * AuthGuard, so request.user is not set yet and the token is checked here.
   */
  protected override async getTracker(req: Record<string, any>): Promise<string> {
    const userId = await this.signedInUserId(req as Request);
    return userId ? `user:${userId}` : trackByIp(req);
  }

  protected override async getErrorMessage(
    _context: ExecutionContext,
    detail: ThrottlerLimitDetail,
  ): Promise<string> {
    return `Too many requests. Please wait ${waitText(Math.max(1, detail.timeToBlockExpire))} and try again.`;
  }

  protected override async throwThrottlingException(
    context: ExecutionContext,
    detail: ThrottlerLimitDetail,
  ): Promise<void> {
    context.switchToHttp().getResponse<Response>()
      .setHeader('Retry-After', Math.max(1, detail.timeToBlockExpire));
    await super.throwThrottlingException(context, detail);
  }

  private async signedInUserId(request: Request): Promise<string | null> {
    const token = /^Bearer (\S+)$/i.exec(request.headers?.authorization ?? '')?.[1];
    if (!token || !this.jwt) return null;
    try {
      const { sub } = await this.jwt.verifyAsync<{ sub?: unknown }>(token, { algorithms: ['HS256'] });
      return typeof sub === 'string' && sub ? sub : null;
    } catch {
      return null;
    }
  }
}
