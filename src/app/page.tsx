"use client";

import React, { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Check, Clipboard, Cpu, Zap, LinkIcon, History } from "lucide-react";
import logo from "@/assets/logo.png";
import Image from "next/image";

import { QRCodeCanvas } from "qrcode.react";

type UrlItem = {
  original: string;
  short: string;
};

export default function ClipLink() {
  const [url, setUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [shortUrl, setShortUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [history, setHistory] = useState<UrlItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);

  useEffect(() => {
    const saved = localStorage.getItem("cliplink-history");
    if (saved) setHistory(JSON.parse(saved));
  }, []);

  const saveHistory = (newHistory: UrlItem[]) => {
    setHistory(newHistory);
    localStorage.setItem("cliplink-history", JSON.stringify(newHistory));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCopied(false);

    if (!url.trim()) {
      setError("Enter a valid URL.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: url, customCode }),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error);

      const final = `${window.location.origin}/${data.shortCode}`;
      setShortUrl(final);

      saveHistory([{ original: url, short: final }, ...history].slice(0, 6));

      setUrl("");
      setCustomCode("");
    } catch (err) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Unexpected error occurred");
      }
    }

    setLoading(false);
  };

  const copy = async () => {
    await navigator.clipboard.writeText(shortUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="min-h-screen bg-[#0f172a] text-white px-6 py-12 flex flex-col items-center">
      {/* HEADER */}
      <div className="text-center mb-12">
        <h1 className="text-5xl font-extrabold tracking-tight text-cyan-400 flex items-center justify-center gap-3">
          <Image
            src={logo}
            alt="ClipLink Logo"
            width={42}
            height={42}
            className="rounded-lg object-contain"
            priority
          />
          ClipLink
        </h1>

        <p className="mt-4 text-gray-300 text-lg">
          Fast • Minimal • Secure Link Shortening
        </p>
      </div>

      {/* MAIN CARD */}
      <Card className="bg-[#1e293b] border-cyan-400/20 shadow-lg w-full max-w-2xl rounded-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-xl text-cyan-300">
            <Zap size={18} /> Shorten a URL
          </CardTitle>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              className="bg-gray-800 text-white border-gray-600"
              placeholder="Enter URL"
              value={url}
              onChange={(e) => setUrl(e.target.value)}
            />

            <Input
              className="bg-gray-800 text-white border-gray-600"
              placeholder="Custom code (optional)"
              value={customCode}
              onChange={(e) => setCustomCode(e.target.value)}
            />

            {error && <p className="text-red-400 text-sm">{error}</p>}

            <Button
              type="submit"
              disabled={loading}
              className="w-full bg-cyan-500 hover:bg-cyan-600 text-black font-bold"
            >
              {loading ? "Generating..." : "Generate Short Link"}
            </Button>
          </form>

          {shortUrl && (
            <div className="mt-6 p-5 bg-gray-800 rounded-xl flex flex-col items-center gap-4 border border-cyan-400/20">
              <a
                href={shortUrl}
                target="_blank"
                className="text-cyan-300 underline flex items-center gap-2 text-lg"
              >
                <LinkIcon size={16} /> {shortUrl}
              </a>

              <Button
                onClick={copy}
                className="bg-cyan-500 hover:bg-cyan-600 text-black"
              >
                {copied ? <Check /> : <Clipboard />}
                {copied ? "Copied!" : "Copy"}
              </Button>

              <QRCodeCanvas
                value={shortUrl}
                size={140}
                bgColor="#1e293b"
                fgColor="#06b6d4"
              />
            </div>
          )}
        </CardContent>
      </Card>

      {/* HISTORY PANEL */}
      <button
        className="mt-6 text-cyan-400 underline flex items-center gap-2"
        onClick={() => setShowHistory(!showHistory)}
      >
        <History /> {showHistory ? "Hide History" : "Show History"}
      </button>

      {showHistory && (
        <div className="mt-6 w-full max-w-2xl space-y-3">
          {history.map((item, i) => (
            <div
              key={i}
              className="bg-[#1e293b] border border-gray-600 p-4 rounded-xl flex justify-between items-center"
            >
              <div className="truncate max-w-[65%]">
                <p className="text-gray-300 truncate">{item.original}</p>
                <a
                  href={item.short}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cyan-400 underline text-sm truncate hover:text-cyan-300"
                >
                  {item.short}
                </a>
              </div>

              <QRCodeCanvas value={item.short} size={65} fgColor="#06b6d4" />
            </div>
          ))}
        </div>
      )}

      {/* FEATURE / INFO SECTION */}
      <section className="mt-20 w-full max-w-3xl text-center">
        <h2 className="text-3xl font-bold text-cyan-400 mb-6">Why ClipLink?</h2>

        <p className="text-gray-300 max-w-xl mx-auto mb-10">
          ClipLink isn’t just another URL shortener — it’s private, fast, and
          built with a developer-first mindset. No tracking. No ads. No
          nonsense.
        </p>

        {/* Feature Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          <div className="bg-[#1e293b] border border-cyan-400/20 p-6 rounded-xl hover:scale-[1.02] transition">
            <Zap className="text-cyan-400 mx-auto mb-3" size={30} />
            <h3 className="font-semibold text-cyan-300 mb-2">Lightning Fast</h3>
            <p className="text-gray-400 text-sm">
              Optimized response time powered by serverless infra.
            </p>
          </div>

          <div className="bg-[#1e293b] border border-cyan-400/20 p-6 rounded-xl hover:scale-[1.02] transition">
            <LinkIcon className="text-cyan-400 mx-auto mb-3" size={30} />
            <h3 className="font-semibold text-cyan-300 mb-2">Custom Links</h3>
            <p className="text-gray-400 text-sm">
              Personalize your short links to match your brand.
            </p>
          </div>

          <div className="bg-[#1e293b] border border-cyan-400/20 p-6 rounded-xl hover:scale-[1.02] transition">
            <Cpu className="text-cyan-400 mx-auto mb-3" size={30} />
            <h3 className="font-semibold text-cyan-300 mb-2">
              Private by Design
            </h3>
            <p className="text-gray-400 text-sm">
              No analytics, no trackers — just pure functionality.
            </p>
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <div className="mt-16 text-gray-400 text-sm flex justify-center gap-3 items-center">
        © {new Date().getFullYear()} ClipLink — Built by Khushi Singh |
        <a
          href="https://www.linkedin.com/in/khushi-singh-55845431b/"
          target="_blank"
          rel="noopener noreferrer"
          className="text-cyan-400 hover:text-cyan-300 underline cursor-pointer"
        >
          Contact
        </a>
      </div>
    </div>
  );
}
