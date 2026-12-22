"use client";

import { useEffect, useRef, useState } from "react";

const API_URL = "http://localhost:5000";

function localScore(clicks: number, rageClicks: number, pageViews: number) {
  return Math.min(100, Math.round(clicks * 2 + rageClicks * 10 + pageViews));
}

export default function Home() {
  const [activeTab, setActiveTab] = useState("Overview");
  const [clicks, setClicks] = useState(0);
  const [rageClicks, setRageClicks] = useState(0);
  const [pageViews, setPageViews] = useState(1);
  const [loadScore, setLoadScore] = useState(0);
  const [scoreSource, setScoreSource] = useState("Local");
  const [adaptiveAuto, setAdaptiveAuto] = useState(false);
  const [manualAdaptive, setManualAdaptive] = useState(false);
  const [preview, setPreview] = useState(false);
  const [income, setIncome] = useState("");
  const [expenses, setExpenses] = useState("");
  const [savings, setSavings] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [backendStatus, setBackendStatus] = useState("Checking backend...");
  const clickTimes = useRef<number[]>([]);

  const tabs = ["Overview", "Telemetry", "Adaptive UI"];
  const adaptive = adaptiveAuto || manualAdaptive;
  const showForm = adaptive || preview;
  const loadLabel =
    loadScore >= 70 ? "High Load" : loadScore >= 40 ? "Moderate Load" : "Low Load";

  useEffect(() => {
    fetch(`${API_URL}/api/test`)
      .then((res) => res.json())
      .then((data) => setBackendStatus(data.message))
      .catch(() => setBackendStatus("Backend offline"));
  }, []);

  useEffect(() => {
    function onClick() {
      const now = Date.now();
      clickTimes.current = clickTimes.current.filter((t) => now - t < 1000);
      clickTimes.current.push(now);
      setClicks((c) => c + 1);
      if (clickTimes.current.length >= 3) {
        setRageClicks((r) => r + 1);
        clickTimes.current = [];
      }
    }
    window.addEventListener("click", onClick, true);
    return () => window.removeEventListener("click", onClick, true);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      const headers = { "Content-Type": "application/json" };
      let score = localScore(clicks, rageClicks, pageViews);
      let adaptiveNow = score >= 70;
      let source = "Local";
      try {
        const body = JSON.stringify({ clicks, rageClicks, pageViews });
        await fetch(`${API_URL}/api/telemetry`, { method: "POST", headers, body });
        const r1 = await fetch(`${API_URL}/api/cognitive-load`, {
          method: "POST",
          headers,
          body,
        });
        const d1 = await r1.json();
        score = d1.cognitiveLoad;
        const r2 = await fetch(`${API_URL}/api/adaptive-ui`, {
          method: "POST",
          headers,
          body: JSON.stringify({ cognitiveLoad: score }),
        });
        const d2 = await r2.json();
        adaptiveNow = d2.adaptiveMode;
        source = "Backend";
      } catch {
        source = "Local";
      }
      setLoadScore(score);
      setAdaptiveAuto(adaptiveNow);
      setScoreSource(source);
    }, 300);
    return () => clearTimeout(timer);
  }, [clicks, rageClicks, pageViews]);

  function goTab(tab: string) {
    setActiveTab(tab);
    setPageViews((p) => p + 1);
  }

  function simulateConfusion() {
    setClicks((c) => c + 10);
    setRageClicks((r) => r + 3);
  }

  function resetTelemetry() {
    setClicks(0);
    setRageClicks(0);
    setPageViews(1);
    setManualAdaptive(false);
    setPreview(false);
    setSubmitted(false);
  }

  function toggleAdaptive() {
    setManualAdaptive(!manualAdaptive);
    setSubmitted(false);
  }

  function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!income || !expenses || !savings) return;
    setSubmitted(true);
  }

  return (
    <main className="min-h-screen bg-[#f7f8fc] text-[#172033]">

      {/* Sidebar */}
      <aside className="fixed left-0 top-0 hidden h-screen w-64 border-r border-[#e9ebf2] bg-white p-6 lg:block">
        <div className="mb-12 flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#6956d9] text-xl font-bold text-white">
            A
          </div>
          <div>
            <h1 className="text-xl font-bold">AuraGen</h1>
            <p className="text-xs text-gray-400">Adaptive Intelligence</p>
          </div>
        </div>

        <p className="mb-4 text-xs font-semibold uppercase tracking-wider text-gray-400">
          Workspace
        </p>

        <div className="space-y-2">
          {tabs.map((tab) => (
            <button
              key={tab}
              onClick={() => goTab(tab)}
              className={`w-full rounded-xl px-4 py-3 text-left text-sm font-medium transition ${activeTab === tab
                ? "bg-[#f0edff] text-[#6956d9]"
                : "text-gray-500 hover:bg-gray-50"
                }`}
            >
              {tab === "Overview" && "◫"}
              {tab === "Telemetry" && "◉"}
              {tab === "Adaptive UI" && "✧"}
              <span className="ml-3">{tab}</span>
            </button>
          ))}
        </div>

        <div className="absolute bottom-6 left-6 right-6 rounded-2xl bg-[#f7f5ff] p-4">
          <p className="text-sm font-semibold text-[#6956d9]">✨ AI Powered</p>
          <p className="mt-2 text-xs leading-5 text-gray-500">
            Interfaces that understand and adapt to users.
          </p>
        </div>
      </aside>

      {/* Main Content */}
      <section className="lg:ml-64">

        {/* Header */}
        <header className="flex items-center justify-between border-b border-[#e9ebf2] bg-white px-5 py-5 sm:px-8">
          <div>
            <h2 className="text-lg font-bold">AuraGen Workspace</h2>
            <p className="text-xs text-gray-400">Self-Healing Generative UI</p>
          </div>

          <div className="flex items-center gap-3">
            <span
              className={`rounded-full px-3 py-2 text-xs font-medium ${
                backendStatus === "Backend offline"
                  ? "bg-red-50 text-red-600"
                  : "bg-green-50 text-green-600"
              }`}
            >
              ● {backendStatus === "Backend offline" ? "Backend Offline" : "System Online"}
            </span>
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#eeeaff] font-bold text-[#6956d9]">
              AG
            </div>
          </div>
        </header>

        <div className="p-5 sm:p-8">

          {/* Overview */}
          {activeTab === "Overview" &&
            (adaptive ? (
              <div className="rounded-2xl border border-purple-200 bg-white p-8 shadow-sm">
                <p className="text-sm font-medium text-[#6956d9]">SIMPLIFIED VIEW</p>
                <h1 className="mt-2 text-3xl font-bold">Let&apos;s make this easier</h1>
                <p className="mt-2 text-sm text-gray-500">
                  AuraGen noticed signs of confusion and simplified the dashboard.
                </p>
                <h2 className="mt-6 text-5xl font-bold text-[#6956d9]">{loadScore}%</h2>
                <p className="text-sm text-gray-400">Cognitive load ({loadLabel})</p>
                <div className="mt-6 flex gap-3">
                  <button
                    onClick={() => goTab("Adaptive UI")}
                    className="rounded-xl bg-[#6956d9] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5743c5]"
                  >
                    Open guided form →
                  </button>
                  <button
                    onClick={resetTelemetry}
                    className="rounded-xl border border-[#6956d9] px-5 py-3 text-sm font-semibold text-[#6956d9]"
                  >
                    Reset
                  </button>
                </div>
              </div>
            ) : (
              <>
                <div className="mb-8 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="mb-2 text-sm font-medium text-[#6956d9]">
                      YOUR INTELLIGENT INTERFACE
                    </p>
                    <h1 className="text-3xl font-bold sm:text-4xl">Welcome to AuraGen</h1>
                    <p className="mt-2 text-sm text-gray-500">
                      Monitor user experience and watch your interface adapt.
                    </p>
                  </div>

                  <div className="flex gap-3">
                    <button
                      onClick={simulateConfusion}
                      className="rounded-xl bg-[#6956d9] px-5 py-3 text-sm font-semibold text-white hover:bg-[#5743c5]"
                    >
                      Simulate Confusion ↗
                    </button>
                    <button
                      onClick={resetTelemetry}
                      className="rounded-xl border border-[#6956d9] px-5 py-3 text-sm font-semibold text-[#6956d9]"
                    >
                      Reset
                    </button>
                  </div>
                </div>

                <div className="mb-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-[#e9ebf2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Cognitive Load</p>
                    <h2 className="mt-4 text-3xl font-bold">{loadScore}%</h2>
                    <div className="mt-4 h-2 rounded-full bg-gray-100">
                      <div
                        className="h-2 rounded-full bg-[#806be9] transition-all"
                        style={{ width: `${loadScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="rounded-2xl border border-[#e9ebf2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Telemetry</p>
                    <h2 className="mt-4 text-2xl font-bold text-green-600">Live</h2>
                    <p className="mt-3 text-xs text-gray-400">
                      {clicks} clicks · {rageClicks} rage clicks
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#e9ebf2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">Adaptive Mode</p>
                    <h2 className="mt-4 text-2xl font-bold">
                      {adaptive ? "Active" : "Inactive"}
                    </h2>
                    <p className="mt-3 text-xs text-gray-400">
                      {adaptive ? "Simplified interface" : "Standard interface"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#e9ebf2] bg-white p-5 shadow-sm">
                    <p className="text-sm text-gray-500">AI Engine</p>
                    <h2 className="mt-4 text-2xl font-bold">Aura AI</h2>
                    <p className="mt-3 text-xs text-gray-400">{backendStatus}</p>
                  </div>
                </div>

                <div className="rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                  <h2 className="text-lg font-bold">Cognitive Analytics</h2>
                  <p className="mt-1 text-sm text-gray-400">User experience monitoring</p>

                  <div className="my-8 rounded-2xl bg-[#f8f7ff] p-6">
                    <p className="text-sm text-gray-500">Current Cognitive Load Score</p>
                    <h1 className="mt-3 text-5xl font-bold text-[#6956d9]">{loadScore}</h1>
                    <p className="mt-2 text-sm font-semibold">{loadLabel}</p>
                    <p className="text-xs text-gray-400">Out of 100</p>
                  </div>

                  <button
                    onClick={() => goTab("Telemetry")}
                    className="rounded-xl border border-[#6956d9] px-5 py-3 text-sm font-semibold text-[#6956d9]"
                  >
                    View Telemetry →
                  </button>
                </div>
              </>
            ))}

          {/* Telemetry */}
          {activeTab === "Telemetry" && (
            <div>
              <p className="mb-2 text-sm font-medium text-[#6956d9]">USER EXPERIENCE</p>
              <h1 className="text-3xl font-bold">Telemetry Dashboard</h1>
              <p className="mt-2 text-sm text-gray-500">
                Live interaction tracking that drives the cognitive load score.
              </p>

              <div className="mt-7 grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-500">Total Clicks</p>
                  <h2 className="mt-4 text-3xl font-bold">{clicks}</h2>
                </div>
                <div className="rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-500">Rage Clicks</p>
                  <h2 className="mt-4 text-3xl font-bold text-red-600">{rageClicks}</h2>
                  <p className="mt-2 text-xs text-gray-400">3+ clicks in 1 second</p>
                </div>
                <div className="rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-500">Page Views</p>
                  <h2 className="mt-4 text-3xl font-bold">{pageViews}</h2>
                </div>
                <div className="rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                  <p className="text-sm text-gray-500">Score Source</p>
                  <h2
                    className={`mt-4 text-2xl font-bold ${
                      scoreSource === "Backend" ? "text-green-600" : "text-amber-600"
                    }`}
                  >
                    {scoreSource}
                  </h2>
                  <p className="mt-2 text-xs text-gray-400">
                    {scoreSource === "Backend" ? "Calculated by API" : "Backend unavailable"}
                  </p>
                </div>
              </div>

              <div className="mt-7 rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                <p className="text-sm text-gray-500">Cognitive Load</p>
                <h2 className="mt-4 text-4xl font-bold text-[#6956d9]">{loadScore}%</h2>
                <p className="mt-1 text-sm font-semibold">{loadLabel}</p>
                <div className="mt-5 h-2 rounded-full bg-gray-100">
                  <div
                    className="h-2 rounded-full bg-[#806be9] transition-all"
                    style={{ width: `${loadScore}%` }}
                  />
                </div>
                <p className="mt-3 text-xs text-gray-400">
                  Score = clicks × 2 + rage clicks × 10 + page views. At 70 or more the UI simplifies.
                </p>

                <div className="mt-5 flex gap-3">
                  <button
                    onClick={simulateConfusion}
                    className="rounded-xl bg-[#6956d9] px-5 py-3 text-sm font-semibold text-white"
                  >
                    Simulate Confusion ↗
                  </button>
                  <button
                    onClick={resetTelemetry}
                    className="rounded-xl border border-[#6956d9] px-5 py-3 text-sm font-semibold text-[#6956d9]"
                  >
                    Reset
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Adaptive UI */}
          {activeTab === "Adaptive UI" && (
            <div>
              <p className="mb-2 text-sm font-medium text-[#6956d9]">INTELLIGENT INTERFACE</p>
              <h1 className="text-3xl font-bold">Adaptive UI</h1>
              <p className="mt-2 text-sm text-gray-500">
                Experience an interface that simplifies itself.
              </p>

              <div className="mt-7 rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold">Aura AI Assistant</h2>
                <p className="mt-2 text-sm text-gray-500">
                  Current load: {loadScore}% ({loadLabel}).{" "}
                  {adaptiveAuto
                    ? "High load detected, so the simplified form was activated automatically."
                    : "The standard interface is active. Use Simulate Confusion to trigger adaptation."}
                </p>

                <div className="my-6 rounded-xl border border-purple-100 bg-purple-50 p-4">
                  <p className="text-xs font-semibold text-[#6956d9]">SUGGESTED ACTION</p>
                  <p className="mt-2 text-sm text-gray-600">
                    Try the adaptive form to see how AuraGen can simplify a complex interface.
                  </p>
                </div>

                <button
                  onClick={toggleAdaptive}
                  className="w-full rounded-xl bg-[#6956d9] py-3 text-sm font-semibold text-white hover:bg-[#5743c5]"
                >
                  {manualAdaptive ? "Disable Adaptive UI" : "Activate Adaptive UI"}
                </button>
              </div>

              <div className="mt-7 rounded-2xl border border-[#e9ebf2] bg-white p-6 shadow-sm">
                <h2 className="text-lg font-bold">Adaptive Interface Preview</h2>
                <p className="mt-1 text-sm text-gray-400">Enter your financial information.</p>

                {showForm ? (
                  <div className="mt-6 max-w-xl">
                    {submitted ? (
                      <div className="rounded-xl bg-green-50 p-6">
                        <h3 className="text-xl font-bold text-green-700">
                          Form Submitted Successfully!
                        </h3>
                        <p className="mt-2 text-sm text-green-600">
                          Your information has been captured in this demo.
                        </p>
                        <button
                          onClick={() => {
                            setSubmitted(false);
                            setIncome("");
                            setExpenses("");
                            setSavings("");
                          }}
                          className="mt-4 rounded-xl bg-[#6956d9] px-5 py-3 text-sm font-semibold text-white"
                        >
                          Submit Another Response
                        </button>
                      </div>
                    ) : (
                      <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                          <label className="mb-2 block text-sm font-medium">
                            Monthly Income (₹)
                          </label>
                          <input
                            type="number"
                            min="1"
                            required
                            value={income}
                            onChange={(e) => setIncome(e.target.value)}
                            placeholder="Enter monthly income"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium">
                            Monthly Expenses (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={expenses}
                            onChange={(e) => setExpenses(e.target.value)}
                            placeholder="Enter monthly expenses"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                          />
                        </div>

                        <div>
                          <label className="mb-2 block text-sm font-medium">
                            Monthly Savings (₹)
                          </label>
                          <input
                            type="number"
                            min="0"
                            required
                            value={savings}
                            onChange={(e) => setSavings(e.target.value)}
                            placeholder="Enter monthly savings"
                            className="w-full rounded-xl border border-gray-200 px-4 py-3 text-sm outline-none focus:border-purple-400"
                          />
                        </div>

                        <button
                          type="submit"
                          className="w-full rounded-xl bg-[#6956d9] py-3 text-sm font-semibold text-white hover:bg-[#5743c5]"
                        >
                          Submit Information →
                        </button>
                      </form>
                    )}
                  </div>
                ) : (
                  <div className="mt-6">
                    <p className="mb-4 text-sm text-gray-500">
                      Activate Adaptive UI to display the simplified form.
                    </p>
                    <button
                      onClick={() => setPreview(true)}
                      className="rounded-xl border border-[#6956d9] px-5 py-3 text-sm font-semibold text-[#6956d9]"
                    >
                      Preview Simplified Form →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          <footer className="mt-8 border-t border-[#e9ebf2] pt-5 text-center text-xs text-gray-400">
            © 2026 AuraGen | Self-Healing Generative UI
          </footer>
        </div>
      </section>
    </main>
  );
}