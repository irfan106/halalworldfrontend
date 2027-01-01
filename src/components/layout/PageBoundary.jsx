import React from "react";
import RefreshIcon from "@mui/icons-material/Refresh";

// A page whose file didn't arrive, or that broke, says so here. The header and
// footer stay, so there is always a way on.
class PageBoundary extends React.Component {
  state = { failedAt: null };

  static getDerivedStateFromError() {
    return { failedAt: "" };
  }

  componentDidCatch() {
    this.setState({ failedAt: this.props.path });
  }

  componentDidUpdate() {
    const { failedAt } = this.state;
    // Another page was opened since.
    if (failedAt && failedAt !== this.props.path) this.setState({ failedAt: null });
  }

  render() {
    if (this.state.failedAt === null) return this.props.children;
    return (
      <div className="wrap notice">
        <h1>This page didn't load</h1>
        <p>
          {navigator.onLine === false
            ? "It isn't on your device yet, and there's no internet. Try again when you're connected."
            : "Check your internet connection, then try again."}
        </p>
        <button type="button" className="button button--primary" onClick={() => window.location.reload()}>
          <RefreshIcon aria-hidden="true" />
          Try again
        </button>
      </div>
    );
  }
}

export default PageBoundary;
