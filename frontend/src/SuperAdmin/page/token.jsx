"use client";

import React, { useState } from 'react';
import { Key, Clock, Copy, Check, Users, Download, FileSpreadsheet } from 'lucide-react';
import Header from "../components/Header";
import Sidebar from "../components/Sidebar";
import { getApiBase } from "@/lib/apiBase";

/* ---------- helper to guarantee JSON + show real HTML errors ---------- */
async function fetchJSON(url, options = {}) {
  const res = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/json",
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });
  const ct = res.headers.get("content-type") || "";
  if (!ct.includes("application/json")) {
    const text = await res.text(); // capture HTML error body
    throw new Error(`Non-JSON response (${res.status}).\n${text.slice(0, 500)}`);
  }
  const data = await res.json();
  if (!res.ok) throw new Error(data?.message || `HTTP ${res.status}`);
  return data;
}

/* -------------------- simple UI atoms (keep your look) -------------------- */
const SimpleCard = ({ children, className = "" }) => (
  <div className={`bg-white rounded-lg shadow-md border border-gray-200 p-6 ${className}`}>{children}</div>
);
const SimpleLabel = ({ children, htmlFor }) => (
  <label htmlFor={htmlFor} className="block text-sm font-medium text-gray-700 mb-1">{children}</label>
);
const SimpleInput = ({ id, type = "text", value, onChange, placeholder, className = "", disabled = false }) => (
  <input id={id} type={type} value={value} onChange={onChange} placeholder={placeholder} disabled={disabled}
    className={`w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 ${className}`} />
);
const SimpleSelect = ({ value, onChange, children, className = "" }) => (
  <select value={value} onChange={onChange}
    className={`w-full rounded-md border border-gray-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 ${className}`}>{children}</select>
);
const SimpleButton = ({ children, onClick, className = "", disabled = false, type = "button" }) => (
  <button type={type} onClick={onClick} disabled={disabled}
    className={`inline-flex items-center justify-center rounded-md bg-black text-white px-4 py-2 text-sm font-medium hover:opacity-90 disabled:opacity-60 ${className}`}>
    {children}
  </button>
);
const SimpleMuted = ({ children }) => <p className="text-xs text-gray-500 mt-1">{children}</p>;
const SimpleAlert = ({ children }) => (
  <div className="bg-amber-50 border border-amber-200 rounded-md p-3 text-sm text-amber-800">{children}</div>
);
const SimpleBadge = ({ children, className = "" }) => (
  <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800 ${className}`}>{children}</span>
);

export default function TokenManagement() {
  // Email-only token generation
  const [userEmail, setUserEmail] = useState('');
  const [expirationTime, setExpirationTime] = useState('24'); // hours
  const [generatedToken, setGeneratedToken] = useState('');
  const [copied, setCopied] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);

  // Bulk token generation
  const [bulkCount, setBulkCount] = useState('');
  const [bulkExpiration, setBulkExpiration] = useState('24');
  const [bulkPrefix, setBulkPrefix] = useState('BULK');
  const [bulkTokens, setBulkTokens] = useState([]);
  const [isBulkGenerating, setIsBulkGenerating] = useState(false);
  const [showBulkResults, setShowBulkResults] = useState(false);

  // uses fetchJSON so you see the real cause if the backend returns HTML
  const generateToken = async () => {
    const email = userEmail.trim();
    if (!email) {
      alert("Please enter the student's email.");
      return;
    }
    setIsGenerating(true);
    try {
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE}/tokens`, {
        method: "POST",
        body: JSON.stringify({ email, valid_hours: Number(expirationTime) }),
      });

      setGeneratedToken(data.token);
      if (data.email_sent) {
        alert(`Token sent to ${email}. Check Gmail inbox / spam.`);
      } else {
        alert(`Token generated, but email failed to send.\n\n${data.smtp_error ? `Error: ${data.smtp_error}` : "Please verify mail settings."}`);
      }
    } catch (err) {
      alert(err.message || "Something went wrong.");
    } finally {
      setIsGenerating(false);
    }
  };

  const resetForm = () => {
    setUserEmail('');
    setExpirationTime('24');
    setGeneratedToken('');
    setCopied(false);
  };

  // Bulk token generation
  const generateBulkTokens = async () => {
    const count = parseInt(bulkCount);
    if (!count || count < 1 || count > 1000) {
      alert("Please enter a valid number between 1 and 1000.");
      return;
    }

    setIsBulkGenerating(true);
    try {
      const API_BASE = getApiBase();
      const data = await fetchJSON(`${API_BASE}/tokens/bulk-generate`, {
        method: "POST",
        body: JSON.stringify({
          count: count,
          valid_hours: Number(bulkExpiration),
          prefix: bulkPrefix.trim() || 'BULK'
        }),
      });

      setBulkTokens(data.tokens || []);
      setShowBulkResults(true);
      alert(`Successfully generated ${count} tokens!`);
    } catch (err) {
      alert(err.message || "Failed to generate bulk tokens.");
    } finally {
      setIsBulkGenerating(false);
    }
  };

  const exportToExcel = async () => {
    if (bulkTokens.length === 0) {
      alert("No tokens to export. Generate tokens first.");
      return;
    }

    try {
      const tokenIds = bulkTokens.map(token => token.id);
      const API_BASE = getApiBase();
      const response = await fetch(
        `${API_BASE}/tokens/export/excel?${new URLSearchParams({
          token_ids: JSON.stringify(tokenIds)
        })}`,
        {
          method: 'GET',
          headers: {
            'Accept': 'application/json',
          },
        }
      );

      if (response.ok) {
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.style.display = 'none';
        a.href = url;
        a.download = `nu-pathways-tokens-${new Date().toISOString().slice(0, 19).replace(/:/g, '-')}.csv`;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
      } else {
        const errorText = await response.text();
        console.error('Export failed:', response.status, errorText);
        alert(`Failed to export tokens. Error: ${response.status} - ${response.statusText}`);
      }
    } catch (err) {
      alert("Export failed: " + err.message);
    }
  };

  const resetBulkForm = () => {
    setBulkCount('');
    setBulkExpiration('24');
    setBulkPrefix('BULK');
    setBulkTokens([]);
    setShowBulkResults(false);
  };

  const copyToken = () => {
    if (!generatedToken) return;
    navigator.clipboard.writeText(generatedToken);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="flex flex-col h-screen">
      <Header />
      <div className="flex flex-1">
        <Sidebar />
        <div className="flex-1 bg-gray-50 p-6">
          {/* Page Header */}
          <div className="mb-6">
            <h1 className="text-2xl font-bold text-gray-900">Token Generator</h1>
            <p className="text-sm text-gray-600">Generate a secure one-time login token for a student to register.</p>
          </div>

          {/* Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Left Column - Generator */}
            <div className="lg:col-span-2 space-y-6">
              <SimpleCard>
                {/* Email Only */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="md:col-span-2">
                    <SimpleLabel htmlFor="userEmail">Student Email</SimpleLabel>
                    <SimpleInput
                      id="userEmail"
                      type="email"
                      placeholder="student@students.nu-lipa.edu.ph or student@gmail.com"
                      value={userEmail}
                      onChange={(e) => setUserEmail(e.target.value)}
                    />
                    <SimpleMuted>Enter the student's email (@students.nu-lipa.edu.ph or @gmail.com) to generate their registration token.</SimpleMuted>
                  </div>
                </div>

                {/* Expiration + Actions */}
                <div className="grid md:grid-cols-2 gap-4 mt-4">
                  <div>
                    <SimpleLabel htmlFor="expires">Expiration</SimpleLabel>
                    <SimpleSelect
                      id="expires"
                      value={expirationTime}
                      onChange={(e) => setExpirationTime(e.target.value)}
                    >
                      <option value="1">1 hour</option>
                      <option value="6">6 hours</option>
                      <option value="12">12 hours</option>
                      <option value="24">24 hours</option>
                      <option value="48">48 hours</option>
                      <option value="72">72 hours</option>
                    </SimpleSelect>
                    <SimpleMuted>The token can be used once and will automatically expire.</SimpleMuted>
                  </div>

                  <div className="flex items-end gap-3">
                    <SimpleButton onClick={generateToken} disabled={isGenerating} className="w-full">
                      {isGenerating ? "Generating…" : "Generate Token"}
                    </SimpleButton>
                    <button onClick={resetForm} className="text-sm text-gray-600 hover:underline">
                      Reset
                    </button>
                  </div>
                </div>
              </SimpleCard>

              {/* Generated Token */}
              <SimpleCard>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 rounded-full bg-gray-100 flex items-center justify-center">
                      <Key className="h-5 w-5 text-gray-700" />
                    </div>
                    <div>
                      <div className="text-sm text-gray-600">Current token</div>
                      <div className="text-lg font-semibold tracking-wider">
                        {generatedToken || "— — — —"}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <SimpleBadge className="bg-purple-100 text-purple-800">
                      <Clock className="h-3 w-3 mr-1" />
                      Expires in {expirationTime}h
                    </SimpleBadge>

                    <SimpleButton
                      onClick={copyToken}
                      className="bg-white text-gray-800 border border-gray-300 hover:bg-gray-50"
                      disabled={!generatedToken}
                    >
                      {copied ? (<><Check className="h-4 w-4 mr-2" /> Copied</>) : (<><Copy className="h-4 w-4 mr-2" /> Copy</>)}
                    </SimpleButton>
                  </div>
                </div>

                {!generatedToken && (
                  <div className="mt-4">
                    <SimpleAlert>
                      No token generated yet. Enter the student's email and click <strong>Generate Token</strong>.
                    </SimpleAlert>
                  </div>
                )}
              </SimpleCard>

              {/* Bulk Token Generation */}
              <SimpleCard>
                <div className="flex items-center gap-2 mb-4">
                  <Users className="h-5 w-5 text-gray-700" />
                  <h3 className="text-lg font-semibold">Bulk Token Generation</h3>
                </div>
                <p className="text-sm text-gray-600 mb-4">
                  Generate multiple tokens at once for distributing to students. Perfect for classroom or batch registrations.
                </p>

                <div className="grid md:grid-cols-3 gap-4">
                  <div>
                    <SimpleLabel htmlFor="bulkCount">Number of Tokens</SimpleLabel>
                    <SimpleInput
                      id="bulkCount"
                      type="number"
                      placeholder="e.g., 50"
                      value={bulkCount}
                      onChange={(e) => setBulkCount(e.target.value)}
                      min="1"
                      max="1000"
                    />
                    <SimpleMuted>Enter how many tokens to generate (1-1000)</SimpleMuted>
                  </div>

                  <div>
                    <SimpleLabel htmlFor="bulkExpires">Expiration</SimpleLabel>
                    <SimpleSelect
                      id="bulkExpires"
                      value={bulkExpiration}
                      onChange={(e) => setBulkExpiration(e.target.value)}
                    >
                      <option value="1">1 hour</option>
                      <option value="6">6 hours</option>
                      <option value="12">12 hours</option>
                      <option value="24">24 hours</option>
                      <option value="48">48 hours</option>
                      <option value="72">72 hours</option>
                    </SimpleSelect>
                  </div>

                  <div>
                    <SimpleLabel htmlFor="bulkPrefix">Prefix (Optional)</SimpleLabel>
                    <SimpleInput
                      id="bulkPrefix"
                      type="text"
                      placeholder="BULK"
                      value={bulkPrefix}
                      onChange={(e) => setBulkPrefix(e.target.value)}
                      maxLength="10"
                    />
                    <SimpleMuted>Prefix for placeholder emails</SimpleMuted>
                  </div>
                </div>

                <div className="flex items-center gap-3 mt-4">
                  <SimpleButton 
                    onClick={generateBulkTokens} 
                    disabled={isBulkGenerating || !bulkCount}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    {isBulkGenerating ? "Generating..." : "Generate Bulk Tokens"}
                  </SimpleButton>
                  
                  {showBulkResults && bulkTokens.length > 0 && (
                    <SimpleButton 
                      onClick={exportToExcel}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      <Download className="h-4 w-4 mr-2" />
                      Export to Excel
                    </SimpleButton>
                  )}
                  
                  <button onClick={resetBulkForm} className="text-sm text-gray-600 hover:underline">
                    Reset
                  </button>
                </div>

                {/* Bulk Results */}
                {showBulkResults && bulkTokens.length > 0 && (
                  <div className="mt-6 p-4 bg-green-50 border border-green-200 rounded-md">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <FileSpreadsheet className="h-4 w-4 text-green-600" />
                        <span className="text-sm font-medium text-green-800">
                          Generated {bulkTokens.length} tokens successfully!
                        </span>
                      </div>
                      <SimpleBadge className="bg-green-100 text-green-800">
                        {bulkExpiration}h expiry
                      </SimpleBadge>
                    </div>
                    
                    <div className="text-xs text-green-700 mb-3">
                      Tokens are ready for distribution. Click "Export to Excel" to download the complete list.
                    </div>
                    
                    {/* Show first few tokens as preview */}
                    <div className="space-y-2 max-h-32 overflow-y-auto">
                      {bulkTokens.slice(0, 5).map((token, index) => (
                        <div key={token.id} className="flex items-center justify-between text-xs bg-white p-2 rounded border">
                          <span className="font-mono tracking-wider">{token.token}</span>
                          <span className="text-gray-500">#{token.id}</span>
                        </div>
                      ))}
                      {bulkTokens.length > 5 && (
                        <div className="text-xs text-gray-500 text-center py-2">
                          ... and {bulkTokens.length - 5} more tokens
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </SimpleCard>
            </div>

            {/* Right Column - Help */}
            <div className="space-y-6">
              <SimpleCard>
                <div className="mb-2 text-lg font-semibold">About Tokens</div>
                <p className="text-sm text-gray-600">
                  A token is a one-time code that lets a new student register securely
                  without sharing a temporary password. Tokens automatically expire.
                </p>
              </SimpleCard>

              <SimpleCard>
                <div className="mb-4 text-lg font-semibold">How to Onboard Students</div>
                <div className="space-y-4">
                  <div>
                    <h4 className="font-medium text-sm mb-2">Individual Student</h4>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-semibold text-xs">1</div>
                        <h5 className="font-medium text-xs">Generate Token</h5>
                        <p className="text-xs text-gray-600">Enter student's email and generate token.</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-semibold text-xs">2</div>
                        <h5 className="font-medium text-xs">Send Securely</h5>
                        <p className="text-xs text-gray-600">System emails token or copy manually.</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-purple-100 text-purple-600 font-semibold text-xs">3</div>
                        <h5 className="font-medium text-xs">Student Registers</h5>
                        <p className="text-xs text-gray-600">Student uses token to register.</p>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <h4 className="font-medium text-sm mb-2">Bulk Generation</h4>
                    <div className="grid gap-3 md:grid-cols-3">
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold text-xs">1</div>
                        <h5 className="font-medium text-xs">Generate Bulk</h5>
                        <p className="text-xs text-gray-600">Enter number of tokens needed.</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold text-xs">2</div>
                        <h5 className="font-medium text-xs">Export Excel</h5>
                        <p className="text-xs text-gray-600">Download complete token list.</p>
                      </div>
                      <div className="space-y-2">
                        <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-100 text-blue-600 font-semibold text-xs">3</div>
                        <h5 className="font-medium text-xs">Distribute</h5>
                        <p className="text-xs text-gray-600">Hand out tokens to students.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </SimpleCard>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
