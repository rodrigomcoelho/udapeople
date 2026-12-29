export interface ICommandHandler<TCommand, TResult> {
  execute(command: TCommand): Promise<any>;
  handle(command: TCommand): Promise<TResult>;
}
