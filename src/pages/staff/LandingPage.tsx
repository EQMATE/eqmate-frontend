import React, { useState } from 'react'

export default function LandingPage() {
  const [file, setFile] = useState(null);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);


  const handleUpload = async () => {
    if (!file) {
      alert("Please select a file first");
      return;
    }

    const formData = new FormData();
    formData.append("file", file);

    try {
      setLoading(true);
      setResult(null);

      const response = await fetch("/api/v1/files", {
        method: "POST",
        body: formData,
      });

      // Read response as text first
      const responseText = await response.text();

      console.log("HTTP Status:", response.status);
      console.log("Response Body:", responseText);

      // Parse JSON only when possible
      let data;

      try {
        data = JSON.parse(responseText);
      } catch {
        throw new Error(
          `Backend returned non-JSON response (${response.status}): ${responseText}`
        );
      }

      if (!response.ok) {
        throw new Error(data.error || "Upload failed");
      }

      setResult(data);
    } catch (error) {
      console.error("Upload Error:", error);
      setResult({ error: error.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <h2>EQMate File Upload Test</h2>

      <input
        type="file"
        accept="image/jpeg,image/png"
        onChange={(e) => setFile(e.target.files?.[0] || null)}
      />

      <button onClick={handleUpload} disabled={!file || loading}>
        {loading ? "Uploading..." : "Upload"}
      </button>

      {result && (
        <pre>{JSON.stringify(result, null, 2)}</pre>
      )}
    </div>
  )
}
