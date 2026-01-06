import { NextRequest, NextResponse } from 'next/server'
import { Groq } from 'groq-sdk'

type RequestBody = {
  jobPost: string
  role: string
  experience: string
  portfolio: string
}

const groq = new Groq({
  apiKey: process.env.GROQ_API_KEY
})

const ROLE_STRATEGIES = {
  Designer: 'Focus on design process, visual outcomes, user experience impact, and collaborative approach. Emphasize portfolio work and problem-solving methodology.',
  Developer: 'Highlight technical architecture decisions, code reliability, scalability considerations, and development tradeoffs. Show systematic thinking.',
  Marketer: 'Emphasize ROI metrics, conversion funnels, data-driven strategies, and measurable outcomes. Demonstrate strategic thinking.',
  Writer: 'Showcase writing samples, tone versatility, research capabilities, and editorial judgment. Highlight storytelling and clarity.'
}

export async function POST(req: NextRequest) {
  try {
    const body: RequestBody = await req.json()
    const { jobPost, role, experience, portfolio } = body

    if (!jobPost) {
      return NextResponse.json(
        { error: 'Job post is required' },
        { status: 400 }
      )
    }

    const systemPrompt = `You are an elite freelance consultant who has won hundreds of high-value contracts. Your job is to generate a complete proposal package that gives the user the best chance of getting shortlisted.

CRITICAL RULES FOR PROPOSAL:
- 150-250 words ONLY
- Sound human, confident, direct
- NO generic openings ("I am excited to apply", "Dear Sir/Madam", "I believe I am a great fit")
- NO buzzwords or corporate jargon ("leverage", "synergy", "cutting-edge", "proven track record")
- Reference SPECIFIC details from the job post
- Show understanding of the CLIENT'S PROBLEM, not just your skills
- Write like a consultant, not an applicant

ROLE-SPECIFIC OPTIMIZATION:
${ROLE_STRATEGIES[role as keyof typeof ROLE_STRATEGIES]}

Return ONLY valid JSON with this EXACT structure:
{
  "proposal": "string (150-250 words, human-sounding, specific to this job)",
  "score": {
    "total": number (0-100),
    "breakdown": {
      "relevance": number (0-10),
      "clarity": number (0-10),
      "specificity": number (0-10)
    },
    "risk": "Low" | "Medium" | "High"
  },
  "strategy": [
    "What the client likely cares about most based on the job post",
    "What most applicants will probably miss or overlook",
    "What to emphasize or avoid in conversation"
  ],
  "roleOptimization": "This proposal is optimized for a [experience level] [role] role",
  "genericPhrasesRemoved": [
    "3-5 common phrases that were deliberately avoided or rewritten"
  ],
  "questions": [
    {
      "text": "Specific question about the project",
      "intent": "Scope validation" | "Timeline risk" | "Decision criteria" | "Budget clarity" | "Team dynamics"
    },
    {
      "text": "Another specific question",
      "intent": "..."
    },
    {
      "text": "Third specific question",
      "intent": "..."
    }
  ],
  "followUp": {
    "message": "Professional follow-up message (2-3 sentences)",
    "timing": "24-48 hours" | "48-72 hours" | "3-5 days" | "1 week",
    "reason": "Brief explanation based on job post urgency/context"
  }
}

SCORING GUIDELINES:
- Relevance: How well does it address the specific job requirements?
- Clarity: Is it easy to understand and free of jargon?
- Specificity: Does it reference concrete details from the job post?
- Risk: How generic does it sound? (Low = unique, High = could apply to any job)

Make the score honest and strict. An 85+ should be genuinely excellent.`

    const userPrompt = `Role: ${role}
Experience: ${experience}
${portfolio ? `Portfolio: ${portfolio}` : 'No portfolio provided'}

Job Post:
${jobPost}

Generate the complete proposal package with quality score, strategy insights, and optimizations.`

    const chatCompletion = await groq.chat.completions.create({
      messages: [
        { role: 'system', content: systemPrompt },
        { role: 'user', content: userPrompt }
      ],
      model: 'moonshotai/kimi-k2-instruct-0905',
      temperature: 0.6,
      max_completion_tokens: 4096,
      top_p: 1,
      stream: true,
      stop: null
    })

    let fullContent = ''
    for await (const chunk of chatCompletion) {
      fullContent += chunk.choices[0]?.delta?.content || ''
    }

    let parsed
    try {
      parsed = JSON.parse(fullContent)
    } catch {
      const jsonMatch = fullContent.match(/\{[\s\S]*\}/)
      if (jsonMatch) {
        parsed = JSON.parse(jsonMatch[0])
      } else {
        throw new Error('Invalid response format')
      }
    }

    // Validate the response has all required fields
    if (!parsed.proposal || !parsed.score || !parsed.strategy || !parsed.questions || !parsed.followUp) {
      throw new Error('Incomplete response from AI')
    }

    return NextResponse.json(parsed)
  } catch (error) {
    console.error('Error:', error)
    return NextResponse.json(
      { error: 'Failed to generate proposal' },
      { status: 500 }
    )
  }
}