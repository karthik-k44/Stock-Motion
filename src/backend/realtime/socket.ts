import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import { VerifyAccessTokenClaims } from '@/backend/common/utils/jwt';
import { logger } from '@/backend/config/logger';
import { db } from '@/backend/db/client';
import { businessesRepository } from '@/backend/modules/businesses/businesses.repository';
import { templatesService } from '@/backend/modules/templates/templates.service';
import type { ActivityResponseType } from '@/backend/types/activity';
import type { DataChangedPayloadType, ResourceTypeEnum } from '@/backend/types/dashboard';
import { AppTabEnum } from '@/backend/types/template';

let io: Server | null = null;

/** Under /api with the rest of the backend, so a single route sends all backend traffic to it (one rule on Vercel). */
export const SOCKET_PATH = '/api/socket.io';

/** Sent just before the server closes a socket whose access token has expired. */
export const SESSION_EXPIRED_EVENT = 'session:expired';

const room = (businessId: string) => `business:${businessId}`;
/** Only roles with the activity tab are sent log entries. */
const activityRoom = (businessId: string) => `${room(businessId)}:activity`;
/** Every socket of one account, so access can be taken away from all of its tabs at once. */
const accountRoom = (accountId: string) => `account:${accountId}`;

/** setTimeout's longest delay (~24.8 days); a longer one would fire at once. */
const MAX_TIMER_MS = 2 ** 31 - 1;

/** `business:join` requests one socket may make per window — each one is a membership lookup. */
const JOIN_LIMIT = { max: 20, windowMs: 60_000 };

export const AttachRealtime = (server: HttpServer): Server => {
  // destroyUpgrade:false — Vite's HMR websocket shares this HTTP server in development.
  io = new Server(server, { path: SOCKET_PATH, destroyUpgrade: false, serveClient: false });

  // Every socket carries the same access token as REST calls; no token, no connection.
  io.use((socket, next) => {
    try {
      const token = typeof socket.handshake.auth?.token === 'string' ? socket.handshake.auth.token : '';
      const claims = VerifyAccessTokenClaims(token);
      socket.data.accountId = claims.accountId;
      socket.data.expiresAt = claims.expiresAt;
      next();
    } catch {
      next(new Error('UNAUTHORIZED'));
    }
  });

  io.on('connection', (socket) => {
    logger.debug(`Realtime client connected ${socket.id}`);
    void socket.join(accountRoom(socket.data.accountId));
    // A socket lives no longer than its token; the client renews it and reconnects.
    const expiry = setTimeout(() => {
      socket.emit(SESSION_EXPIRED_EVENT);
      socket.disconnect(true);
    }, Math.min(Math.max(0, socket.data.expiresAt - Date.now()), MAX_TIMER_MS));
    socket.on('disconnect', () => clearTimeout(expiry));
    let joins = { count: 0, resetAt: Date.now() + JOIN_LIMIT.windowMs };
    // A client watches one business at a time, and only one it is a member of.
    socket.on('business:join', async (businessId: unknown, ack?: (ok: boolean) => void) => {
      const reply = typeof ack === 'function' ? ack : () => {};
      if (Date.now() > joins.resetAt) joins = { count: 0, resetAt: Date.now() + JOIN_LIMIT.windowMs };
      if (++joins.count > JOIN_LIMIT.max) return reply(false);
      if (typeof businessId !== 'string') return reply(false);
      const membership = await businessesRepository.FindMembership(db, businessId, socket.data.accountId);
      if (!membership) return reply(false);
      for (const joined of socket.rooms) if (joined.startsWith('business:')) await socket.leave(joined);
      await socket.join(room(businessId));
      if (templatesService.CanOpen(templatesService.Get(membership.type), membership.role, AppTabEnum.ACTIVITY)) await socket.join(activityRoom(businessId));
      reply(true);
    });
  });
  return io;
};

export const BroadcastChange = (businessId: string, resources: ResourceTypeEnum[], activity: ActivityResponseType[] = []): void => {
  if (!io) return;
  const send = (entries: ActivityResponseType[]): DataChangedPayloadType => ({ businessId, resources, activity: entries });
  io.to(activityRoom(businessId)).emit('data:changed', send(activity));
  io.to(room(businessId)).except(activityRoom(businessId)).emit('data:changed', send([]));
};

/** Stop an account's open tabs receiving a business's changes (they were removed, or left the team). */
export const RevokeRealtimeAccess = (businessId: string, accountId: string): void => {
  io?.in(accountRoom(accountId)).socketsLeave([room(businessId), activityRoom(businessId)]);
};

export const RevokeRealtimeActivity = (businessId: string, accountId: string): void => {
  io?.in(accountRoom(accountId)).socketsLeave(activityRoom(businessId));
};

export const CloseRealtime = async (): Promise<void> => {
  if (!io) return;
  await io.close();
  io = null;
};
