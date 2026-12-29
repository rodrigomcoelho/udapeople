import { createParamDecorator, ExecutionContext } from '@nestjs/common';
export const Usr = createParamDecorator((_, ctx: ExecutionContext) => {
  return ctx.switchToHttp().getRequest().user;
});
