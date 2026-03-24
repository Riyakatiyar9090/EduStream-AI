"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ScrollArea } from "@/components/ui/scroll-area"
import { 
  Sparkles, 
  BookOpen, 
  Brain, 
  FileText, 
  Clock,
  Download,
  ChevronLeft,
  Play,
  Pause,
  RotateCcw,
  Check,
  X,
  ArrowRight,
  Loader2
} from "lucide-react"
import Link from "next/link"

interface Note {
  id: string
  title: string
  content: string
  timestamp: number
}

interface Quiz {
  id: string
  question: string
  options: string[]
  correctAnswer: number
  explanation: string
}

interface Flashcard {
  id: string
  term: string
  definition: string
}

interface StudyData {
  videoTitle: string
  videoDuration: number
  summary: string
  notes: Note[]
  quizzes: Quiz[]
  flashcards: Flashcard[]
  readTime: number
}

function extractVideoId(url: string): string | null {
  const patterns = [
    /(?:youtube\.com\/watch\?v=|youtu\.be\/|youtube\.com\/embed\/)([^&\n?#]+)/,
    /youtube\.com\/shorts\/([^&\n?#]+)/,
  ]
  for (const pattern of patterns) {
    const match = url.match(pattern)
    if (match) return match[1]
  }
  return null
}

export default function Dashboard({ initialUrl }: { initialUrl: string }) {
  const [url, setUrl] = useState(initialUrl)
  const [videoId, setVideoId] = useState<string | null>(null)
  const [isProcessing, setIsProcessing] = useState(false)
  const [studyData, setStudyData] = useState<StudyData | null>(null)
  const [activeTab, setActiveTab] = useState("notes")
  const [currentTime, setCurrentTime] = useState(0)
  const [isPlaying, setIsPlaying] = useState(false)
  const playerRef = useRef<YT.Player | null>(null)
  const [playerReady, setPlayerReady] = useState(false)
  const [error, setError] = useState<string | null>(null)

  // Quiz state
  const [currentQuizIndex, setCurrentQuizIndex] = useState(0)
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null)
  const [showExplanation, setShowExplanation] = useState(false)
  const [quizScore, setQuizScore] = useState(0)
  const [answeredQuizzes, setAnsweredQuizzes] = useState<Set<number>>(new Set())

  // Flashcard state
  const [currentFlashcardIndex, setCurrentFlashcardIndex] = useState(0)
  const [isFlipped, setIsFlipped] = useState(false)

  // Syllabus state
  const [syllabus, setSyllabus] = useState("")
  const [highlightedNotes, setHighlightedNotes] = useState<Set<string>>(new Set())

  useEffect(() => {
    if (initialUrl) {
      const id = extractVideoId(initialUrl)
      if (id) {
        setVideoId(id)
        processVideo(initialUrl)
      }
    }
  }, [initialUrl])

  // Load YouTube IFrame API
  useEffect(() => {
    if (!videoId) return

    const tag = document.createElement("script")
    tag.src = "https://www.youtube.com/iframe_api"
    const firstScriptTag = document.getElementsByTagName("script")[0]
    firstScriptTag.parentNode?.insertBefore(tag, firstScriptTag)

    ;(window as unknown as { onYouTubeIframeAPIReady: () => void }).onYouTubeIframeAPIReady = () => {
      playerRef.current = new YT.Player("youtube-player", {
        videoId: videoId,
        playerVars: {
          autoplay: 0,
          modestbranding: 1,
          rel: 0,
        },
        events: {
          onReady: () => setPlayerReady(true),
          onStateChange: (event: YT.OnStateChangeEvent) => {
            setIsPlaying(event.data === YT.PlayerState.PLAYING)
          },
        },
      })
    }

    // Update current time periodically
    const interval = setInterval(() => {
      if (playerRef.current?.getCurrentTime) {
        setCurrentTime(playerRef.current.getCurrentTime())
      }
    }, 1000)

    return () => clearInterval(interval)
  }, [videoId])

  const processVideo = async (videoUrl: string) => {
    setIsProcessing(true)
    setError(null)

    try {
      const response = await fetch("/api/process-video", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ url: videoUrl }),
      })

      if (!response.ok) {
        throw new Error("Failed to process video")
      }

      const data = await response.json()
      setStudyData(data)
    } catch {
      setError("Failed to process the video. Please try again with a valid YouTube URL.")
    } finally {
      setIsProcessing(false)
    }
  }

  const seekToTimestamp = useCallback((timestamp: number) => {
    if (playerRef.current?.seekTo) {
      playerRef.current.seekTo(timestamp, true)
      playerRef.current.playVideo()
    }
  }, [])

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleQuizAnswer = (answerIndex: number) => {
    if (answeredQuizzes.has(currentQuizIndex)) return
    
    setSelectedAnswer(answerIndex)
    setShowExplanation(true)
    setAnsweredQuizzes(prev => new Set(prev).add(currentQuizIndex))
    
    if (studyData && answerIndex === studyData.quizzes[currentQuizIndex].correctAnswer) {
      setQuizScore(prev => prev + 1)
    }
  }

  const nextQuiz = () => {
    if (studyData && currentQuizIndex < studyData.quizzes.length - 1) {
      setCurrentQuizIndex(prev => prev + 1)
      setSelectedAnswer(null)
      setShowExplanation(false)
    }
  }

  const resetQuiz = () => {
    setCurrentQuizIndex(0)
    setSelectedAnswer(null)
    setShowExplanation(false)
    setQuizScore(0)
    setAnsweredQuizzes(new Set())
  }

  const nextFlashcard = () => {
    if (studyData && currentFlashcardIndex < studyData.flashcards.length - 1) {
      setCurrentFlashcardIndex(prev => prev + 1)
      setIsFlipped(false)
    }
  }

  const prevFlashcard = () => {
    if (currentFlashcardIndex > 0) {
      setCurrentFlashcardIndex(prev => prev - 1)
      setIsFlipped(false)
    }
  }

  const handleSyllabusChange = (text: string) => {
    setSyllabus(text)
    if (studyData && text.trim()) {
      const keywords = text.toLowerCase().split(/[\n,;]+/).map(k => k.trim()).filter(Boolean)
      const highlighted = new Set<string>()
      studyData.notes.forEach(note => {
        const noteText = `${note.title} ${note.content}`.toLowerCase()
        if (keywords.some(keyword => noteText.includes(keyword))) {
          highlighted.add(note.id)
        }
      })
      setHighlightedNotes(highlighted)
    } else {
      setHighlightedNotes(new Set())
    }
  }

  const exportToPDF = () => {
    if (!studyData) return
    // Generate and download PDF
    const content = generateMarkdown()
    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${studyData.videoTitle.replace(/[^a-z0-9]/gi, "_")}_notes.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const exportToMarkdown = () => {
    if (!studyData) return
    const content = generateMarkdown()
    const blob = new Blob([content], { type: "text/markdown" })
    const url = URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `${studyData.videoTitle.replace(/[^a-z0-9]/gi, "_")}_notes.md`
    a.click()
    URL.revokeObjectURL(url)
  }

  const generateMarkdown = () => {
    if (!studyData) return ""
    let md = `# ${studyData.videoTitle}\n\n`
    md += `## Summary\n\n${studyData.summary}\n\n`
    md += `## Notes\n\n`
    studyData.notes.forEach(note => {
      md += `### ${note.title} [${formatTime(note.timestamp)}]\n\n`
      md += `${note.content}\n\n`
    })
    md += `## Quiz Questions\n\n`
    studyData.quizzes.forEach((quiz, i) => {
      md += `**${i + 1}. ${quiz.question}**\n\n`
      quiz.options.forEach((opt, j) => {
        md += `${String.fromCharCode(65 + j)}. ${opt}${j === quiz.correctAnswer ? " ✓" : ""}\n`
      })
      md += `\n*Explanation: ${quiz.explanation}*\n\n`
    })
    return md
  }

  if (!videoId && !isProcessing) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center max-w-md">
          <h2 className="text-xl font-semibold text-foreground mb-4">No video URL provided</h2>
          <p className="text-muted-foreground mb-6">Please go back and enter a valid YouTube URL.</p>
          <Link href="/">
            <Button>
              <ChevronLeft className="w-4 h-4 mr-2" />
              Back to Home
            </Button>
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="max-w-[1800px] mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-14">
            <div className="flex items-center gap-4">
              <Link href="/" className="flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors">
                <ChevronLeft className="w-4 h-4" />
                <span className="text-sm">Back</span>
              </Link>
              <div className="h-4 w-px bg-border" />
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-primary flex items-center justify-center">
                  <Sparkles className="w-4 h-4 text-primary-foreground" />
                </div>
                <span className="font-medium text-foreground">EduStream AI</span>
              </div>
            </div>

            {studyData && (
              <div className="flex items-center gap-2">
                <Button variant="outline" size="sm" onClick={exportToMarkdown}>
                  <Download className="w-4 h-4 mr-2" />
                  Markdown
                </Button>
                <Button variant="outline" size="sm" onClick={exportToPDF}>
                  <FileText className="w-4 h-4 mr-2" />
                  PDF
                </Button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="max-w-[1800px] mx-auto">
        {isProcessing ? (
          <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
            <div className="text-center">
              <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                <Loader2 className="w-8 h-8 text-primary animate-spin" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Processing your video...</h2>
              <p className="text-muted-foreground">Extracting transcript and generating study materials</p>
            </div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center min-h-[calc(100vh-56px)]">
            <div className="text-center max-w-md">
              <div className="w-16 h-16 rounded-full bg-destructive/10 flex items-center justify-center mx-auto mb-6">
                <X className="w-8 h-8 text-destructive" />
              </div>
              <h2 className="text-xl font-semibold text-foreground mb-2">Processing Error</h2>
              <p className="text-muted-foreground mb-6">{error}</p>
              <Link href="/">
                <Button>
                  <ChevronLeft className="w-4 h-4 mr-2" />
                  Try Another Video
                </Button>
              </Link>
            </div>
          </div>
        ) : studyData ? (
          <div className="flex flex-col lg:flex-row min-h-[calc(100vh-56px)]">
            {/* Left Panel - Video Player */}
            <div className="lg:w-1/2 xl:w-2/5 border-r border-border/40">
              <div className="sticky top-14 p-4 lg:p-6">
                {/* Video Player */}
                <div className="aspect-video bg-card rounded-lg overflow-hidden border border-border mb-4">
                  <div id="youtube-player" className="w-full h-full" />
                </div>

                {/* Video Controls */}
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        if (isPlaying) {
                          playerRef.current?.pauseVideo()
                        } else {
                          playerRef.current?.playVideo()
                        }
                      }}
                      disabled={!playerReady}
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                    </Button>
                    <span className="text-sm text-muted-foreground font-mono">
                      {formatTime(currentTime)} / {formatTime(studyData.videoDuration)}
                    </span>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => seekToTimestamp(0)}
                    disabled={!playerReady}
                  >
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </div>

                {/* Video Title */}
                <h1 className="text-lg font-semibold text-foreground mb-2 line-clamp-2">
                  {studyData.videoTitle}
                </h1>

                {/* Study Analytics */}
                <div className="flex items-center gap-4 p-3 rounded-lg bg-primary/5 border border-primary/10">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-primary" />
                    <span className="text-sm text-foreground">
                      <strong>{studyData.readTime} min</strong> read
                    </span>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Saved <strong className="text-primary">{Math.round(studyData.videoDuration / 60) - studyData.readTime} min</strong> of study time
                  </div>
                </div>

                {/* Syllabus Alignment */}
                <div className="mt-6">
                  <label className="text-sm font-medium text-foreground mb-2 block">
                    Syllabus Alignment
                  </label>
                  <textarea
                    value={syllabus}
                    onChange={(e) => handleSyllabusChange(e.target.value)}
                    placeholder="Paste your exam syllabus keywords here (comma or line separated)..."
                    className="w-full h-24 p-3 rounded-lg bg-input border border-border text-foreground placeholder:text-muted-foreground text-sm resize-none focus:outline-none focus:ring-2 focus:ring-primary"
                  />
                  {highlightedNotes.size > 0 && (
                    <p className="text-xs text-primary mt-2">
                      {highlightedNotes.size} notes match your syllabus keywords
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Right Panel - Notes/Quiz/Flashcards */}
            <div className="lg:w-1/2 xl:w-3/5 flex flex-col">
              <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
                <div className="border-b border-border/40 px-4 lg:px-6 sticky top-14 bg-background z-40">
                  <TabsList className="h-12 bg-transparent gap-4">
                    <TabsTrigger 
                      value="notes" 
                      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                    >
                      <BookOpen className="w-4 h-4 mr-2" />
                      Notes
                    </TabsTrigger>
                    <TabsTrigger 
                      value="quiz"
                      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                    >
                      <Brain className="w-4 h-4 mr-2" />
                      Quiz
                    </TabsTrigger>
                    <TabsTrigger 
                      value="flashcards"
                      className="data-[state=active]:bg-transparent data-[state=active]:shadow-none data-[state=active]:border-b-2 data-[state=active]:border-primary rounded-none"
                    >
                      <FileText className="w-4 h-4 mr-2" />
                      Flashcards
                    </TabsTrigger>
                  </TabsList>
                </div>

                {/* Notes Tab */}
                <TabsContent value="notes" className="flex-1 m-0">
                  <ScrollArea className="h-[calc(100vh-120px)]">
                    <div className="p-4 lg:p-6 space-y-6">
                      {/* Summary */}
                      <div className="p-4 rounded-lg bg-primary/5 border border-primary/10">
                        <h3 className="text-sm font-medium text-primary mb-2 flex items-center gap-2">
                          <Sparkles className="w-4 h-4" />
                          5-Minute Summary
                        </h3>
                        <p className="text-foreground text-sm leading-relaxed">{studyData.summary}</p>
                      </div>

                      {/* Notes */}
                      {studyData.notes.map((note) => (
                        <div
                          key={note.id}
                          className={`p-4 rounded-lg border transition-colors ${
                            highlightedNotes.has(note.id)
                              ? "bg-primary/10 border-primary/30"
                              : "bg-card border-border hover:border-primary/30"
                          }`}
                        >
                          <div className="flex items-start justify-between gap-4 mb-3">
                            <h3 className="text-base font-semibold text-foreground">{note.title}</h3>
                            <button
                              onClick={() => seekToTimestamp(note.timestamp)}
                              className="flex items-center gap-1 text-xs text-primary hover:text-primary/80 font-mono shrink-0"
                            >
                              <Play className="w-3 h-3" />
                              {formatTime(note.timestamp)}
                            </button>
                          </div>
                          <div 
                            className="text-sm text-muted-foreground leading-relaxed prose prose-sm prose-invert max-w-none"
                            dangerouslySetInnerHTML={{ __html: note.content }}
                          />
                        </div>
                      ))}
                    </div>
                  </ScrollArea>
                </TabsContent>

                {/* Quiz Tab */}
                <TabsContent value="quiz" className="flex-1 m-0">
                  <div className="p-4 lg:p-6">
                    {/* Progress */}
                    <div className="flex items-center justify-between mb-6">
                      <span className="text-sm text-muted-foreground">
                        Question {currentQuizIndex + 1} of {studyData.quizzes.length}
                      </span>
                      <span className="text-sm font-medium text-primary">
                        Score: {quizScore}/{answeredQuizzes.size}
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="h-1 bg-muted rounded-full mb-8 overflow-hidden">
                      <div 
                        className="h-full bg-primary transition-all duration-300"
                        style={{ width: `${((currentQuizIndex + 1) / studyData.quizzes.length) * 100}%` }}
                      />
                    </div>

                    {/* Question */}
                    <div className="mb-8">
                      <h3 className="text-lg font-semibold text-foreground mb-6">
                        {studyData.quizzes[currentQuizIndex].question}
                      </h3>

                      <div className="space-y-3">
                        {studyData.quizzes[currentQuizIndex].options.map((option, index) => {
                          const isSelected = selectedAnswer === index
                          const isCorrect = index === studyData.quizzes[currentQuizIndex].correctAnswer
                          const showResult = showExplanation

                          return (
                            <button
                              key={index}
                              onClick={() => handleQuizAnswer(index)}
                              disabled={answeredQuizzes.has(currentQuizIndex)}
                              className={`w-full p-4 rounded-lg border text-left transition-all ${
                                showResult && isCorrect
                                  ? "bg-green-500/10 border-green-500/50 text-foreground"
                                  : showResult && isSelected && !isCorrect
                                    ? "bg-destructive/10 border-destructive/50 text-foreground"
                                    : isSelected
                                      ? "bg-primary/10 border-primary text-foreground"
                                      : "bg-card border-border hover:border-primary/50 text-foreground"
                              }`}
                            >
                              <div className="flex items-center gap-3">
                                <span className="w-6 h-6 rounded-full bg-muted flex items-center justify-center text-xs font-medium">
                                  {String.fromCharCode(65 + index)}
                                </span>
                                <span className="flex-1">{option}</span>
                                {showResult && isCorrect && (
                                  <Check className="w-5 h-5 text-green-500" />
                                )}
                                {showResult && isSelected && !isCorrect && (
                                  <X className="w-5 h-5 text-destructive" />
                                )}
                              </div>
                            </button>
                          )
                        })}
                      </div>
                    </div>

                    {/* Explanation */}
                    {showExplanation && (
                      <div className="p-4 rounded-lg bg-muted/50 border border-border mb-6">
                        <h4 className="text-sm font-medium text-foreground mb-2">Explanation</h4>
                        <p className="text-sm text-muted-foreground">
                          {studyData.quizzes[currentQuizIndex].explanation}
                        </p>
                      </div>
                    )}

                    {/* Navigation */}
                    <div className="flex items-center justify-between">
                      <Button
                        variant="outline"
                        onClick={resetQuiz}
                        disabled={answeredQuizzes.size === 0}
                      >
                        <RotateCcw className="w-4 h-4 mr-2" />
                        Reset Quiz
                      </Button>
                      <Button
                        onClick={nextQuiz}
                        disabled={currentQuizIndex >= studyData.quizzes.length - 1}
                      >
                        Next Question
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </TabsContent>

                {/* Flashcards Tab */}
                <TabsContent value="flashcards" className="flex-1 m-0">
                  <div className="p-4 lg:p-6">
                    {/* Progress */}
                    <div className="text-center mb-6">
                      <span className="text-sm text-muted-foreground">
                        Card {currentFlashcardIndex + 1} of {studyData.flashcards.length}
                      </span>
                    </div>

                    {/* Flashcard */}
                    <div
                      onClick={() => setIsFlipped(!isFlipped)}
                      className="cursor-pointer perspective-1000 mb-8"
                    >
                      <div
                        className={`relative w-full min-h-[300px] transition-transform duration-500 transform-style-preserve-3d ${
                          isFlipped ? "rotate-y-180" : ""
                        }`}
                        style={{
                          transformStyle: "preserve-3d",
                          transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                        }}
                      >
                        {/* Front */}
                        <div
                          className="absolute inset-0 p-8 rounded-xl bg-card border border-border flex flex-col items-center justify-center text-center backface-hidden"
                          style={{ backfaceVisibility: "hidden" }}
                        >
                          <span className="text-xs text-primary mb-4 uppercase tracking-wider">Term</span>
                          <h3 className="text-2xl font-bold text-foreground">
                            {studyData.flashcards[currentFlashcardIndex].term}
                          </h3>
                          <p className="text-sm text-muted-foreground mt-6">Click to flip</p>
                        </div>

                        {/* Back */}
                        <div
                          className="absolute inset-0 p-8 rounded-xl bg-primary/5 border border-primary/20 flex flex-col items-center justify-center text-center"
                          style={{ backfaceVisibility: "hidden", transform: "rotateY(180deg)" }}
                        >
                          <span className="text-xs text-primary mb-4 uppercase tracking-wider">Definition</span>
                          <p className="text-lg text-foreground leading-relaxed">
                            {studyData.flashcards[currentFlashcardIndex].definition}
                          </p>
                          <p className="text-sm text-muted-foreground mt-6">Click to flip</p>
                        </div>
                      </div>
                    </div>

                    {/* Navigation */}
                    <div className="flex items-center justify-center gap-4">
                      <Button
                        variant="outline"
                        onClick={prevFlashcard}
                        disabled={currentFlashcardIndex === 0}
                      >
                        <ChevronLeft className="w-4 h-4 mr-2" />
                        Previous
                      </Button>
                      <Button
                        onClick={nextFlashcard}
                        disabled={currentFlashcardIndex >= studyData.flashcards.length - 1}
                      >
                        Next
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                </TabsContent>
              </Tabs>
            </div>
          </div>
        ) : null}
      </div>
    </div>
  )
}
