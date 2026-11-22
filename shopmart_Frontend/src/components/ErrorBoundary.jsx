import { Component } from "react";

// Kisi page mein error aaye to poori app blank nahi hogi, error screen par dikhega.
export default class ErrorBoundary extends Component {
  state = { error: null };
  static getDerivedStateFromError(error) {
    return { error };
  }
  componentDidUpdate(prev) {
    if (this.state.error && prev.resetKey !== this.props.resetKey) this.setState({ error: null });
  }
  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="mx-auto max-w-xl p-6">
        <h2 className="text-lg font-bold text-red-600">Is page mein error aaya</h2>
        <pre className="mt-3 overflow-auto rounded-lg bg-red-50 p-3 text-xs text-red-800">
          {String(this.state.error?.stack || this.state.error)}
        </pre>
        <button onClick={() => location.reload()} className="mt-4 rounded-lg bg-blue-600 px-4 py-2 text-white">
          Reload
        </button>
      </div>
    );
  }
}
