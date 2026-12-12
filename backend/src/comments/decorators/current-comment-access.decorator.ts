import { createParamDecorator, ExecutionContext } from '@nestjs/common';

export const CurrentCommentAccess = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().commentAccess;
});