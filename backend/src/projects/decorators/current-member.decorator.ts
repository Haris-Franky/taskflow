import { createParamDecorator, ExecutionContext } from '@nestjs/common';

// Renvoie la ligne project_members de l'utilisateur courant (posée par le guard)
export const CurrentMember = createParamDecorator((_data: unknown, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().projectMember;
});