import { useState } from "react";
import "./App.css";

function App() {
  const [input, setInput] = useState("");
  const [output, setOutput] = useState("");

  const analyze = async () => {
    try {
      const res = await fetch("http://localhost:3000/api/ai/analyze", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ input }),
      });

      const data = await res.json();
      setOutput(data.output);
    } catch (err) {
      setOutput("Backend not connected");
    }
  };

  return (
    <div style={{ padding: 20 }}>
      <h1>FinPilot AI 💰</h1>

      <textarea
        rows="4"
        placeholder="Enter income & expenses..."
        onChange={(e) => setInput(e.target.value)}
      />

      <br /><br />

      <button onClick={analyze}>Analyze</button>

      <p>{output}</p>
    </div>
  );
}

export default App;