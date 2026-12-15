import { Component, type ComponentChildren } from "preact";

interface Props {
  moduleName: string;
  children: ComponentChildren;
}

interface State {
  hasError: boolean;
}

/**
 * Isolates runtime crashes inside any module so a broken tile never
 * white-screens the rest of the TV dashboard.
 */
export class ModuleErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-full w-full flex-col justify-between">
          <div className="text-base font-bold text-hearth-focus">
            {this.props.moduleName} paused
          </div>
          <div className="text-xs text-hearth-muted">
            Module error isolated safely. Open Modules to reinstall or remove.
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
