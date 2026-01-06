'use client'

import { useState } from 'react'

const emptyResult: Result = {
  proposal: '',
  score: {
    total: 0,
    breakdown: { relevance: 0, clarity: 0, specificity: 0 },
    risk: 'Low',
  },
  strategy: [],
  roleOptimization: '',
  genericPhrasesRemoved: [],
  questions: [],
  followUp: { message: '', timing: '', reason: '' },
}

type Question = {
  text: string
  intent: string
}

type Result = {
  proposal: string
  score: {
    total: number
    breakdown: {
      relevance: number
      clarity: number
      specificity: number
    }
    risk: string
  }
  strategy: string[]
  roleOptimization: string
  genericPhrasesRemoved: string[]
  questions: Question[]
  followUp: {
    message: string
    timing: string
    reason: string
  }
}

export default function Home() {
  const [formData, setFormData] = useState({
    jobPost: '',
    role: 'Developer',
    experience: 'Mid',
    portfolio: ''
  })
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<Result | null>(emptyResult)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setResult(null)

    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData)
      })

      if (!res.ok) {
        throw new Error('Failed to generate proposal')
      }

      const data = await res.json()
      setResult(data ?? emptyResult)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong')
    } finally {
      setLoading(false)
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600'
    if (score >= 60) return 'text-yellow-600'
    return 'text-red-600'
  }

  const getRiskColor = (risk: string) => {
    if (risk === 'Low') return 'bg-green-100 text-green-800'
    if (risk === 'Medium') return 'bg-yellow-100 text-yellow-800'
    return 'bg-red-100 text-red-800'
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            AI Proposal Generator
          </h1>
          <p className="text-gray-600">Generate winning proposals with AI-powered strategy</p>
        </div>

        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-6 mb-8">
          <div className="mb-4">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Job Post *
            </label>
            <textarea
              required
              value={formData.jobPost}
              onChange={(e) => setFormData({ ...formData, jobPost: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              rows={8}
              placeholder="Paste the job description here..."
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Role *
              </label>
              <select
                value={formData.role}
                onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Designer</option>
                <option>Developer</option>
                <option>Marketer</option>
                <option>Writer</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Experience Level *
              </label>
              <select
                value={formData.experience}
                onChange={(e) => setFormData({ ...formData, experience: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option>Junior</option>
                <option>Mid</option>
                <option>Senior</option>
              </select>
            </div>
          </div>

          <div className="mb-6">
            <label className="block text-sm font-medium text-gray-700 mb-2">
              Portfolio Link (Optional)
            </label>
            <input
              type="url"
              value={formData.portfolio}
              onChange={(e) => setFormData({ ...formData, portfolio: e.target.value })}
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="https://..."
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-3 rounded-md font-medium hover:bg-blue-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition"
          >
            {loading ? 'Generating...' : 'Generate Proposal'}
          </button>
        </form>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 rounded-lg p-4 mb-8">
            {error}
          </div>
        )}

        {result && (
          <div className="space-y-6">
            {/* Quality Score */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Proposal Quality Score</h2>
              <div className="flex items-center gap-4 mb-4">
                <div className={`text-5xl font-bold ${getScoreColor(result.score.total)}`}>
                  {result.score.total}
                </div>
                <div className="text-gray-500 text-lg">/ 100</div>
              </div>
              <div className="space-y-2 mb-4">
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Relevance to job</span>
                  <span className="font-medium">{result.score.breakdown.relevance}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Clarity</span>
                  <span className="font-medium">{result.score.breakdown.clarity}/10</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-gray-700">Specificity</span>
                  <span className="font-medium">{result.score.breakdown.specificity}/10</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-gray-700">Risk of sounding generic:</span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getRiskColor(result.score.risk)}`}>
                  {result.score.risk}
                </span>
              </div>
            </div>

            {/* Strategy Block */}
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">How to Win This Job</h2>
              <ul className="space-y-3">
                {result.strategy.map((item, i) => (
                  <li key={i} className="flex gap-3">
                    <span className="text-blue-600 font-bold">→</span>
                    <span className="text-gray-700">{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Role Optimization */}
            <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
              <p className="text-sm text-purple-900">
                <span className="font-semibold">✓ Optimized:</span> {result.roleOptimization}
              </p>
            </div>

            {/* Proposal */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-semibold text-gray-900">Your Proposal</h2>
                <button
                  onClick={() => copyToClipboard(result.proposal)}
                  className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded transition"
                >
                  Copy
                </button>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap leading-relaxed">{result.proposal}</p>
            </div>

            {/* Generic Phrases Removed */}
            <div className="bg-green-50 border border-green-200 rounded-lg p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-3">Generic Phrases Removed</h2>
              <p className="text-sm text-gray-600 mb-3">These common phrases were deliberately avoided or rewritten:</p>
              <ul className="space-y-2">
                {result.genericPhrasesRemoved.map((phrase, i) => (
                  <li key={i} className="flex gap-2 items-start">
                    <span className="text-red-500 mt-1">✗</span>
                    <span className="text-gray-700 line-through">{phrase}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Clarification Questions */}
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-semibold text-gray-900 mb-4">Clarification Questions</h2>
              <div className="space-y-4">
                {result.questions.map((q, i) => (
                  <div key={i} className="border-l-4 border-blue-500 pl-4">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-medium text-gray-900">Question {i + 1}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-1 rounded">
                        {q.intent}
                      </span>
                    </div>
                    <p className="text-gray-700">{q.text}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Follow-up Message */}
            <div className="bg-white rounded-lg shadow p-6">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-xl font-semibold text-gray-900">Follow-up Message</h2>
                <button
                  onClick={() => copyToClipboard(result.followUp.message)}
                  className="text-sm bg-gray-100 hover:bg-gray-200 px-3 py-1 rounded transition"
                >
                  Copy
                </button>
              </div>
              <p className="text-gray-700 whitespace-pre-wrap mb-4">{result.followUp.message}</p>
              <div className="border-t pt-4">
                <div className="flex items-start gap-3 text-sm">
                  <div>
                    <span className="font-medium text-gray-900">Recommended timing:</span>
                    <span className="text-gray-700 ml-2">{result.followUp.timing}</span>
                  </div>
                </div>
                <p className="text-gray-600 text-sm mt-2">
                  <span className="font-medium">Reason:</span> {result.followUp.reason}
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}