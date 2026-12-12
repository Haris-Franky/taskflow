import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentTicketAccess = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().ticketAccess;
});