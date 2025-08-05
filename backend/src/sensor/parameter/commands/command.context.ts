import { CommandState } from '@sensor/parameter/commands/command.states';

export class CommandContext {
  private state: CommandState;

  constructor(initialState: CommandState) {
    this.state = initialState;
  }

  setState(newState: CommandState): void {
    this.state = newState;
  }

  execute(): void {
    this.state.handle(this);
  }
}
