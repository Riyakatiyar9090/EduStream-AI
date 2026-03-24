"use client"

import { useState } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Sparkles, BookOpen, Brain, FileText, Clock, Zap, ChevronRight } from "lucide-react"

export default function LandingPage() {
  const [url, setUrl] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const router = useRouter()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!url.trim()) return
    
    setIsLoading(true)
    // Navigate to dashboard with the URL
    router.push(`/dashboard?url=${encodeURIComponent(url)}`)
  }

  const features = [
    {
      icon: BookOpen,
      title: "Exam-Ready Notes",
      description: "Structured Markdown notes with hierarchical topics, bullet points, and must-know facts highlighted.",
    },
    {
      icon: Brain,
      title: "Smart Quiz Engine",
      description: "10 MCQs generated from video content with detailed explanations for each answer.",
    },
    {
      icon: Clock,
      title: "5-Minute Summary",
      description: "Concise 250-word executive summary at the top of every note set.",
    },
    {
      icon: Zap,
      title: "Spaced Repetition",
      description: "Click-to-flip flashcards for key terms and definitions to maximize retention.",
    },
    {
      icon: FileText,
      title: "Multi-Format Export",
      description: "One-click download to PDF for printing or Markdown for Notion/Obsidian.",
    },
    {
      icon: Sparkles,
      title: "Timestamp Sync",
      description: "Every heading links back to the exact second in the YouTube video.",
    },
  ]

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 backdrop-blur-sm fixed top-0 w-full z-50 bg-background/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-primary-foreground" />
              </div>
              <span className="font-semibold text-lg text-foreground">EduStream AI</span>
            </div>
            <nav className="hidden md:flex items-center gap-8">
              <a href="#features" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                How it Works
              </a>
            </nav>
            <Button variant="outline" size="sm" className="hidden sm:flex">
              Sign In
            </Button>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Badge */}
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 border border-primary/20 text-primary text-sm mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            <span>AI-Powered Study Assistant</span>
          </div>

          {/* Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-foreground tracking-tight mb-6 text-balance">
            Transform YouTube Lectures into{" "}
            <span className="text-primary">Exam-Ready</span> Study Materials
          </h1>

          {/* Subheadline */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-12 text-pretty">
            Paste any YouTube lecture URL and get AI-generated notes, quizzes, and flashcards optimized for high-stakes exams like IAS, JEE, and more.
          </p>

          {/* URL Input Form */}
          <form onSubmit={handleSubmit} className="max-w-2xl mx-auto mb-8">
            <div className="relative flex items-center gap-2 p-2 rounded-xl bg-card border border-border shadow-lg shadow-primary/5">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10">
                <Sparkles className="w-5 h-5 text-primary" />
              </div>
              <input
                type="url"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                placeholder="Paste YouTube URL here..."
                className="flex-1 bg-transparent border-none outline-none text-foreground placeholder:text-muted-foreground text-base px-2"
              />
              <Button 
                type="submit" 
                disabled={isLoading || !url.trim()}
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-6"
              >
                {isLoading ? (
                  <span className="flex items-center gap-2">
                    <span className="w-4 h-4 border-2 border-primary-foreground/30 border-t-primary-foreground rounded-full animate-spin" />
                    Processing
                  </span>
                ) : (
                  <span className="flex items-center gap-2">
                    Transform
                    <ChevronRight className="w-4 h-4" />
                  </span>
                )}
              </Button>
            </div>
          </form>

          {/* Trust indicator */}
          <p className="text-sm text-muted-foreground">
            Works with any YouTube video including auto-generated captions
          </p>
        </div>

        {/* Stats Section */}
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-20">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
            {[
              { value: "80%", label: "Time Saved" },
              { value: "10K+", label: "Videos Processed" },
              { value: "50K+", label: "Notes Generated" },
              { value: "4.9/5", label: "User Rating" },
            ].map((stat, index) => (
              <div key={index} className="text-center">
                <div className="text-3xl sm:text-4xl font-bold text-foreground mb-1">{stat.value}</div>
                <div className="text-sm text-muted-foreground">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Features Section */}
        <section id="features" className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Everything you need to ace your exams
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Powerful AI features designed specifically for students preparing for competitive exams.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <div
                key={index}
                className="p-6 rounded-xl bg-card border border-border hover:border-primary/50 transition-colors group"
              >
                <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4 group-hover:bg-primary/20 transition-colors">
                  <feature.icon className="w-6 h-6 text-primary" />
                </div>
                <h3 className="text-lg font-semibold text-foreground mb-2">{feature.title}</h3>
                <p className="text-muted-foreground text-sm">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* How it Works Section */}
        <section id="how-it-works" className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 mt-32">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              How it works
            </h2>
            <p className="text-lg text-muted-foreground">
              Three simple steps to transform any lecture into study materials.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                step: "01",
                title: "Paste URL",
                description: "Copy any YouTube lecture URL and paste it into the input field above.",
              },
              {
                step: "02",
                title: "AI Processing",
                description: "Our AI extracts transcripts, identifies key topics, and generates study materials.",
              },
              {
                step: "03",
                title: "Study & Export",
                description: "Review notes, take quizzes, flip flashcards, and export to PDF or Markdown.",
              },
            ].map((item, index) => (
              <div key={index} className="relative">
                <div className="text-6xl font-bold text-primary/10 mb-4">{item.step}</div>
                <h3 className="text-xl font-semibold text-foreground mb-2">{item.title}</h3>
                <p className="text-muted-foreground">{item.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 mt-32">
          <div className="text-center p-12 rounded-2xl bg-card border border-border">
            <h2 className="text-3xl font-bold text-foreground mb-4">
              Ready to transform your study sessions?
            </h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-xl mx-auto">
              Join thousands of students who are already saving hours on their exam preparation.
            </p>
            <Button 
              size="lg" 
              className="bg-primary hover:bg-primary/90 text-primary-foreground"
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            >
              Get Started Free
              <ChevronRight className="w-4 h-4 ml-2" />
            </Button>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                <Sparkles className="w-4 h-4 text-primary-foreground" />
              </div>
              <span className="font-medium text-foreground">EduStream AI</span>
            </div>
            <p className="text-sm text-muted-foreground">
              Built for students, by students. Transform any lecture into exam-ready materials.
            </p>
          </div>
        </div>
      </footer>
    </div>
  )
}
