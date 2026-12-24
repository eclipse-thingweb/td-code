import React from "react";
import { createRoot } from "react-dom/client";
import { TDViewer } from "@editdor/viewer";
import "@editdor/viewer/style.css";
import "./viewer.css";

const host = acquireVsCodeApi();
const root = createRoot(document.getElementById("root"));

class Preview extends React.Component {
  state = { failedModel: null };

  componentDidCatch() {
    this.setState({ failedModel: this.props.model });
  }

  render() {
    if (this.state.failedModel === this.props.model) {
      return (
        <p role="alert">
          Cannot display this TD or TM. Check the document structure.
        </p>
      );
    }
    return <TDViewer td={this.props.model} />;
  }
}

window.addEventListener("message", ({ data }) => {
  try {
    const model = JSON.parse(data.text);
    if (!model || typeof model !== "object" || Array.isArray(model)) {
      throw new Error("Expected a JSON object.");
    }
    root.render(<Preview key={data.uri} model={model} />);
  } catch (error) {
    root.render(<p role="alert">{error.message}</p>);
  }
});
host.postMessage("ready");
