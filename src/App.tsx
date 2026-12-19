
import TentViewer from "./components/three/tentViewier";
import "./index.css";

function App() {
  return (
    <main className="app">
      <header className="header">
        <div>
          <h1>Tent Configurator</h1>
          <p>Customize your promotional tent</p>
        </div>

        <span className="status">3D Preview</span>
      </header>

      <section className="preview-section">
        <div className="preview-heading">
          <h2>Product Preview</h2>
          <p>Drag to rotate · Scroll to zoom</p>
        </div>

        <TentViewer />
      </section>
    </main>
  );
}

export default App;
