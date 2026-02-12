'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Separator } from '@/components/ui/separator'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Switch } from '@/components/ui/switch'
import { Label } from '@/components/ui/label'
import { callAIAgent } from '@/lib/aiAgent'
import { Search, FileText, ArrowLeft, Download, Loader2, Star, TrendingUp, ShoppingCart, ExternalLink, Clock, ChevronRight, AlertCircle, CheckCircle } from 'lucide-react'

const THEME_VARS = {
  '--background': '35 29% 95%',
  '--foreground': '30 22% 14%',
  '--card': '35 29% 92%',
  '--card-foreground': '30 22% 14%',
  '--popover': '35 29% 90%',
  '--popover-foreground': '30 22% 14%',
  '--primary': '27 61% 26%',
  '--primary-foreground': '35 29% 98%',
  '--secondary': '35 20% 88%',
  '--secondary-foreground': '30 22% 18%',
  '--accent': '43 75% 38%',
  '--accent-foreground': '35 29% 98%',
  '--destructive': '0 84% 60%',
  '--destructive-foreground': '0 0% 98%',
  '--muted': '35 15% 85%',
  '--muted-foreground': '30 20% 45%',
  '--border': '27 61% 26%',
  '--input': '35 15% 75%',
  '--ring': '27 61% 26%',
} as React.CSSProperties

const RESEARCH_COORDINATOR_ID = '698e3d1b96952cb9b1ff52de'

interface ResearchData {
  research_topic?: string
  workflow_status?: string
  research_findings?: any
  pricing_data?: any
  report_info?: any
  summary?: string
  next_steps?: string
}

interface AgentInfo {
  id: string
  name: string
  purpose: string
}

const AGENTS: AgentInfo[] = [
  { id: '698e3d1b96952cb9b1ff52de', name: 'Research Coordinator', purpose: 'Orchestrates research workflow' },
  { id: '698e3ce4366498d66c4f2178', name: 'Research Agent', purpose: 'Deep web research and analysis' },
  { id: '698e3cf6a7eb0a142757a319', name: 'Price Comparison', purpose: 'Multi-retailer pricing data' },
  { id: '698e3d0696952cb9b1ff52dd', name: 'Report Generator', purpose: 'PDF report synthesis' },
]

function renderMarkdown(text: string) {
  if (!text) return null
  return (
    <div className="space-y-2">
      {text.split('\n').map((line, i) => {
        if (line.startsWith('### ')) return <h4 key={i} className="font-semibold text-sm mt-3 mb-1">{line.slice(4)}</h4>
        if (line.startsWith('## ')) return <h3 key={i} className="font-semibold text-base mt-3 mb-1">{line.slice(3)}</h3>
        if (line.startsWith('# ')) return <h2 key={i} className="font-bold text-lg mt-4 mb-2">{line.slice(2)}</h2>
        if (line.startsWith('- ') || line.startsWith('* ')) return <li key={i} className="ml-4 list-disc text-sm">{formatInline(line.slice(2))}</li>
        if (/^\d+\.\s/.test(line)) return <li key={i} className="ml-4 list-decimal text-sm">{formatInline(line.replace(/^\d+\.\s/, ''))}</li>
        if (!line.trim()) return <div key={i} className="h-1" />
        return <p key={i} className="text-sm leading-relaxed">{formatInline(line)}</p>
      })}
    </div>
  )
}

function formatInline(text: string) {
  const parts = text.split(/\*\*(.*?)\*\*/g)
  if (parts.length === 1) return text
  return parts.map((part, i) => i % 2 === 1 ? <strong key={i} className="font-semibold">{part}</strong> : part)
}

function StarRating({ rating }: { rating: string }) {
  const numRating = parseFloat(rating) || 0
  const fullStars = Math.floor(numRating)

  return (
    <div className="flex items-center gap-1">
      {[...Array(5)].map((_, i) => (
        <Star key={i} className={`w-4 h-4 ${i < fullStars ? 'fill-accent text-accent' : 'text-muted'}`} />
      ))}
      <span className="ml-1 text-sm text-muted-foreground">{rating}</span>
    </div>
  )
}

export default function Home() {
  const [screen, setScreen] = useState<'main' | 'progress' | 'results'>('main')
  const [topic, setTopic] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [progressStep, setProgressStep] = useState(1)
  const [researchData, setResearchData] = useState<ResearchData | null>(null)
  const [pdfUrl, setPdfUrl] = useState<string | null>(null)
  const [recentSearches, setRecentSearches] = useState<string[]>([])
  const [activeAgentId, setActiveAgentId] = useState<string | null>(null)
  const [sampleDataEnabled, setSampleDataEnabled] = useState(false)

  useEffect(() => {
    const saved = localStorage.getItem('recentSearches')
    if (saved) {
      try {
        setRecentSearches(JSON.parse(saved))
      } catch {
        setRecentSearches([])
      }
    }
  }, [])

  useEffect(() => {
    if (sampleDataEnabled) {
      setTopic('best wireless noise-canceling headphones')
      setScreen('results')
      setResearchData({
        research_topic: 'best wireless noise-canceling headphones',
        workflow_status: 'completed',
        research_findings: {
          topic: 'best wireless noise-canceling headphones',
          summary: 'Comprehensive analysis of top-rated wireless noise-canceling headphones based on expert reviews, user feedback, and technical specifications.',
          products: [
            {
              name: 'Sony WH-1000XM5',
              specifications: 'Premium wireless headphones with industry-leading ANC, 30-hour battery life, LDAC codec support, multipoint connectivity',
              user_reviews: 'Highly praised for exceptional noise cancellation and comfort. Users report outstanding audio quality and long battery life.',
              rating: '4.8',
              expert_opinions: 'Consistently rated as the best overall by major tech publications. Superior ANC performance and audio fidelity.',
              pros: ['Best-in-class noise cancellation', 'Exceptional comfort for long sessions', 'Premium audio quality', 'Long battery life'],
              cons: ['Expensive', 'Not foldable', 'Limited customization'],
              recommended_for: 'Professionals, frequent travelers, audiophiles seeking premium ANC experience'
            },
            {
              name: 'Bose QuietComfort Ultra',
              specifications: 'Spatial audio support, immersive ANC, 24-hour battery, CustomTune technology, premium materials',
              user_reviews: 'Users love the comfortable fit and powerful bass. Praised for effective noise cancellation in various environments.',
              rating: '4.6',
              expert_opinions: 'Top choice for comfort and spatial audio. Bose signature sound with enhanced immersive experience.',
              pros: ['Superior comfort', 'Immersive spatial audio', 'Strong ANC', 'Premium build quality'],
              cons: ['Pricey', 'Battery life shorter than competitors', 'App required for best experience'],
              recommended_for: 'Comfort-focused users, music enthusiasts, those seeking spatial audio features'
            },
            {
              name: 'Apple AirPods Max',
              specifications: 'Computational audio, adaptive EQ, spatial audio with dynamic head tracking, 20-hour battery, premium aluminum build',
              user_reviews: 'Apple ecosystem users rave about seamless integration. Premium feel but divisive design choices.',
              rating: '4.5',
              expert_opinions: 'Best for Apple users. Excellent sound quality and ANC but high price and heavy design.',
              pros: ['Seamless Apple integration', 'Premium build', 'Excellent sound quality', 'Effective ANC'],
              cons: ['Very expensive', 'Heavy design', 'Proprietary case', 'Limited codec support'],
              recommended_for: 'Apple ecosystem users, those prioritizing build quality and integration'
            }
          ],
          sources: ['RTINGS', 'Sound Guys', 'The Verge', 'CNET', 'What Hi-Fi'],
          reasoning: 'Selection based on ANC performance, audio quality, comfort, battery life, and value. Tested across multiple use cases including travel, work, and music listening.'
        },
        pricing_data: {
          search_query: 'wireless noise-canceling headphones pricing',
          comparison_summary: 'Prices vary significantly across retailers with frequent sales. Best deals found during seasonal promotions.',
          products: [
            {
              product_name: 'Sony WH-1000XM5',
              retailers: [
                {
                  retailer_name: 'Amazon',
                  price: '$328',
                  availability: 'In Stock',
                  deal: '15% off',
                  purchase_link: 'https://amazon.com/sony-wh1000xm5',
                  shipping_info: 'Free shipping, arrives in 2 days'
                },
                {
                  retailer_name: 'Best Buy',
                  price: '$349',
                  availability: 'In Stock',
                  deal: 'N/A',
                  purchase_link: 'https://bestbuy.com/sony-wh1000xm5',
                  shipping_info: 'Free shipping, store pickup available'
                },
                {
                  retailer_name: 'B&H Photo',
                  price: '$398',
                  availability: 'In Stock',
                  deal: 'N/A',
                  purchase_link: 'https://bhphotovideo.com/sony-wh1000xm5',
                  shipping_info: 'Free shipping, arrives in 3-5 days'
                }
              ],
              best_deal: 'Amazon offers the best value at $328 with 15% discount and fast shipping',
              price_range: '$328 - $398'
            },
            {
              product_name: 'Bose QuietComfort Ultra',
              retailers: [
                {
                  retailer_name: 'Bose.com',
                  price: '$429',
                  availability: 'In Stock',
                  deal: 'N/A',
                  purchase_link: 'https://bose.com/qc-ultra',
                  shipping_info: 'Free shipping and returns'
                },
                {
                  retailer_name: 'Amazon',
                  price: '$379',
                  availability: 'In Stock',
                  deal: '12% off',
                  purchase_link: 'https://amazon.com/bose-qc-ultra',
                  shipping_info: 'Free Prime shipping'
                }
              ],
              best_deal: 'Amazon at $379 with 12% discount saves $50 vs retail',
              price_range: '$379 - $429'
            },
            {
              product_name: 'Apple AirPods Max',
              retailers: [
                {
                  retailer_name: 'Apple Store',
                  price: '$549',
                  availability: 'In Stock',
                  deal: 'N/A',
                  purchase_link: 'https://apple.com/airpods-max',
                  shipping_info: 'Free shipping, arrives in 1-2 weeks'
                },
                {
                  retailer_name: 'Amazon',
                  price: '$479',
                  availability: 'Limited Stock',
                  deal: '13% off',
                  purchase_link: 'https://amazon.com/airpods-max',
                  shipping_info: 'Free Prime shipping'
                }
              ],
              best_deal: 'Amazon saves $70 but limited availability - monitor for restocks',
              price_range: '$479 - $549'
            }
          ],
          recommendations: 'Best time to buy: Black Friday, Prime Day, or back-to-school sales. Consider refurbished options from authorized dealers for additional savings.'
        },
        report_info: {
          report_title: 'Wireless Noise-Canceling Headphones Research Report',
          executive_summary: 'Comprehensive analysis of premium wireless noise-canceling headphones. Sony WH-1000XM5 leads in ANC performance and value. Bose QuietComfort Ultra excels in comfort. Apple AirPods Max best for Apple users.',
          sections: [
            { section_title: 'Market Overview', content: 'Premium ANC headphone market dominated by Sony, Bose, and Apple with prices ranging $300-$550.' },
            { section_title: 'Performance Analysis', content: 'Sony leads in ANC effectiveness and battery life. Bose offers superior comfort. Apple provides best ecosystem integration.' },
            { section_title: 'Value Assessment', content: 'Sony offers best overall value. Current deals make it highly competitive.' }
          ],
          recommendations: 'For most users: Sony WH-1000XM5. For comfort priority: Bose QC Ultra. For Apple users: AirPods Max.',
          file_generated: true
        },
        summary: 'Research complete. Found 3 top-tier options with comprehensive pricing data across major retailers. Sony WH-1000XM5 recommended for best overall value.',
        next_steps: 'Review detailed comparison, check current deals, and purchase from recommended retailer based on your priorities.'
      })
      setPdfUrl('https://example.com/sample-research-report.pdf')
    } else {
      if (screen === 'results' && researchData?.research_topic === 'best wireless noise-canceling headphones') {
        setScreen('main')
        setResearchData(null)
        setPdfUrl(null)
        setTopic('')
      }
    }
  }, [sampleDataEnabled])

  const saveRecentSearch = (searchTopic: string) => {
    const updated = [searchTopic, ...recentSearches.filter(s => s !== searchTopic)].slice(0, 3)
    setRecentSearches(updated)
    localStorage.setItem('recentSearches', JSON.stringify(updated))
  }

  const startResearch = async () => {
    if (!topic.trim() || sampleDataEnabled) return

    setError(null)
    setLoading(true)
    setScreen('progress')
    setProgressStep(1)
    setActiveAgentId(RESEARCH_COORDINATOR_ID)

    try {
      const progressInterval = setInterval(() => {
        setProgressStep(prev => {
          if (prev < 3) return prev + 1
          clearInterval(progressInterval)
          return prev
        })
      }, 2000)

      const result = await callAIAgent(topic, RESEARCH_COORDINATOR_ID)

      clearInterval(progressInterval)
      setProgressStep(3)

      if (result.success && result.response?.result) {
        const data = result.response.result as ResearchData
        setResearchData(data)

        const files = Array.isArray(result.module_outputs?.artifact_files) ? result.module_outputs.artifact_files : []
        if (files.length > 0 && files[0]?.file_url) {
          setPdfUrl(files[0].file_url)
        }

        saveRecentSearch(topic)
        setScreen('results')
      } else {
        throw new Error(result.error || 'Failed to complete research')
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred during research')
      setScreen('main')
    } finally {
      setLoading(false)
      setActiveAgentId(null)
    }
  }

  const resetToMain = () => {
    setScreen('main')
    setTopic('')
    setResearchData(null)
    setPdfUrl(null)
    setError(null)
    setProgressStep(1)
    if (sampleDataEnabled) {
      setSampleDataEnabled(false)
    }
  }

  const downloadPDF = () => {
    if (pdfUrl) {
      window.open(pdfUrl, '_blank')
    }
  }

  const products = Array.isArray(researchData?.research_findings?.products) ? researchData.research_findings.products : []
  const pricingProducts = Array.isArray(researchData?.pricing_data?.products) ? researchData.pricing_data.products : []
  const sources = Array.isArray(researchData?.research_findings?.sources) ? researchData.research_findings.sources : []
  const reportSections = Array.isArray(researchData?.report_info?.sections) ? researchData.report_info.sections : []

  return (
    <div style={THEME_VARS} className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto p-4 md:p-8">
        {/* Header */}
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-primary flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary-foreground" />
            </div>
            <div>
              <h1 className="text-2xl md:text-3xl font-serif font-bold text-foreground tracking-wide">Personal Research Assistant</h1>
              <p className="text-sm text-muted-foreground">AI-powered product research and analysis</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Label htmlFor="sample-toggle" className="text-sm font-medium">Sample Data</Label>
            <Switch id="sample-toggle" checked={sampleDataEnabled} onCheckedChange={setSampleDataEnabled} />
          </div>
        </header>

        {/* Main Screen */}
        {screen === 'main' && (
          <div className="space-y-6">
            <Card className="border-border shadow-lg">
              <CardHeader className="text-center pb-4">
                <CardTitle className="text-2xl font-serif">What would you like to research?</CardTitle>
                <CardDescription>Enter a product category or specific item to begin comprehensive analysis</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
                    <Input
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      onKeyDown={(e) => e.key === 'Enter' && startResearch()}
                      placeholder="Enter your research topic..."
                      maxLength={200}
                      className="pl-10 h-12 text-base border-border"
                      disabled={loading || sampleDataEnabled}
                    />
                  </div>
                  <div className="flex justify-between items-center text-xs text-muted-foreground">
                    <span>Press Enter to submit</span>
                    <span>{topic.length}/200</span>
                  </div>
                </div>

                <Button
                  onClick={startResearch}
                  disabled={!topic.trim() || loading || sampleDataEnabled}
                  className="w-full h-12 bg-accent hover:bg-accent/90 text-accent-foreground font-semibold text-base"
                >
                  {loading ? <Loader2 className="w-5 h-5 animate-spin mr-2" /> : <Search className="w-5 h-5 mr-2" />}
                  Start Research
                </Button>

                {error && (
                  <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg">
                    <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                    <p className="text-sm text-destructive">{error}</p>
                  </div>
                )}
              </CardContent>
            </Card>

            {recentSearches.length > 0 && (
              <Card className="border-border">
                <CardHeader className="pb-3">
                  <CardTitle className="text-lg font-serif flex items-center gap-2">
                    <Clock className="w-5 h-5" />
                    Recent Searches
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex flex-wrap gap-2">
                    {recentSearches.map((search, i) => (
                      <Badge
                        key={i}
                        variant="secondary"
                        className="cursor-pointer hover:bg-secondary/80 transition-colors px-3 py-1.5"
                        onClick={() => !sampleDataEnabled && setTopic(search)}
                      >
                        {search}
                      </Badge>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-lg font-serif">Example Research Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  {[
                    'best wireless noise-canceling headphones',
                    'budget gaming laptops under $1000',
                    'top-rated standing desks for home office',
                    'electric toothbrushes with app connectivity'
                  ].map((example, i) => (
                    <button
                      key={i}
                      onClick={() => !sampleDataEnabled && setTopic(example)}
                      className="text-left p-3 rounded-lg border border-border hover:bg-card transition-colors text-sm"
                      disabled={sampleDataEnabled}
                    >
                      <ChevronRight className="w-4 h-4 inline mr-1 text-muted-foreground" />
                      {example}
                    </button>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Progress Screen */}
        {screen === 'progress' && (
          <div className="max-w-2xl mx-auto space-y-6">
            <Card className="border-border shadow-lg">
              <CardHeader className="text-center">
                <CardTitle className="text-2xl font-serif">Research in Progress</CardTitle>
                <CardDescription className="text-base mt-2">Analyzing: {topic}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-8">
                <div className="space-y-4">
                  {[
                    { step: 1, label: 'Researching products...', icon: Search },
                    { step: 2, label: 'Comparing prices...', icon: TrendingUp },
                    { step: 3, label: 'Generating report...', icon: FileText }
                  ].map(({ step, label, icon: Icon }) => (
                    <div key={step} className="flex items-center gap-4">
                      <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                        progressStep >= step ? 'bg-accent text-accent-foreground' : 'bg-muted text-muted-foreground'
                      }`}>
                        {progressStep > step ? (
                          <CheckCircle className="w-5 h-5" />
                        ) : progressStep === step ? (
                          <Loader2 className="w-5 h-5 animate-spin" />
                        ) : (
                          <Icon className="w-5 h-5" />
                        )}
                      </div>
                      <div className="flex-1">
                        <p className={`font-medium ${progressStep >= step ? 'text-foreground' : 'text-muted-foreground'}`}>{label}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <Progress value={(progressStep / 3) * 100} className="h-2" />

                <Button
                  variant="outline"
                  onClick={resetToMain}
                  className="w-full"
                >
                  Cancel Research
                </Button>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Results Screen */}
        {screen === 'results' && researchData && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <Button variant="outline" onClick={resetToMain} className="gap-2">
                <ArrowLeft className="w-4 h-4" />
                New Research
              </Button>
              {pdfUrl && (
                <Button onClick={downloadPDF} className="gap-2 bg-accent hover:bg-accent/90">
                  <Download className="w-4 h-4" />
                  Download PDF Report
                </Button>
              )}
            </div>

            <Card className="border-border shadow-lg">
              <CardHeader>
                <CardTitle className="text-2xl font-serif">{researchData.research_topic}</CardTitle>
                <CardDescription className="text-base mt-2">{researchData.summary}</CardDescription>
              </CardHeader>
              <CardContent>
                {researchData.next_steps && (
                  <div className="mt-4 p-4 bg-accent/10 border border-accent/20 rounded-lg">
                    <h4 className="font-semibold mb-2 flex items-center gap-2">
                      <CheckCircle className="w-4 h-4" />
                      Next Steps
                    </h4>
                    {renderMarkdown(researchData.next_steps)}
                  </div>
                )}
              </CardContent>
            </Card>

            <Tabs defaultValue="overview" className="space-y-4">
              <TabsList className="grid w-full grid-cols-4 bg-card border border-border">
                <TabsTrigger value="overview">Overview</TabsTrigger>
                <TabsTrigger value="products">Products</TabsTrigger>
                <TabsTrigger value="pricing">Pricing</TabsTrigger>
                <TabsTrigger value="report">Report</TabsTrigger>
              </TabsList>

              <TabsContent value="overview" className="space-y-6">
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="font-serif flex items-center gap-2">
                        <Star className="w-5 h-5 text-accent" />
                        Research Summary
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.research_findings?.summary ?? '')}
                    </CardContent>
                  </Card>

                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="font-serif flex items-center gap-2">
                        <TrendingUp className="w-5 h-5 text-accent" />
                        Price Analysis
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.pricing_data?.comparison_summary ?? '')}
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-border">
                  <CardHeader>
                    <CardTitle className="font-serif">Top Recommendations</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {products.slice(0, 3).map((product: any, i: number) => (
                        <div key={i} className="p-4 border border-border rounded-lg bg-card space-y-3">
                          <div className="flex items-start justify-between">
                            <h4 className="font-semibold text-base">{product.name}</h4>
                            <Badge className="bg-accent text-accent-foreground">#{i + 1}</Badge>
                          </div>
                          {product.rating && <StarRating rating={product.rating} />}
                          <p className="text-sm text-muted-foreground line-clamp-3">{product.specifications}</p>
                          {Array.isArray(product.pros) && product.pros.length > 0 && (
                            <div className="pt-2 border-t border-border">
                              <p className="text-xs font-semibold mb-1 text-accent">Top Benefits:</p>
                              <ul className="text-xs space-y-1">
                                {product.pros.slice(0, 2).map((pro: string, j: number) => (
                                  <li key={j} className="flex items-start gap-1">
                                    <CheckCircle className="w-3 h-3 flex-shrink-0 mt-0.5 text-accent" />
                                    <span>{pro}</span>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {sources.length > 0 && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="text-sm font-serif">Research Sources</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex flex-wrap gap-2">
                        {sources.map((source: string, i: number) => (
                          <Badge key={i} variant="outline">{source}</Badge>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="products" className="space-y-4">
                {products.map((product: any, i: number) => (
                  <Card key={i} className="border-border">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="font-serif">{product.name}</CardTitle>
                          {product.rating && (
                            <div className="mt-2">
                              <StarRating rating={product.rating} />
                            </div>
                          )}
                        </div>
                        <Badge className="bg-accent text-accent-foreground">Rank #{i + 1}</Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div>
                        <h4 className="font-semibold text-sm mb-2">Specifications</h4>
                        <p className="text-sm text-muted-foreground">{product.specifications}</p>
                      </div>

                      <Separator />

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        {Array.isArray(product.pros) && product.pros.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-sm mb-2 text-accent">Pros</h4>
                            <ul className="space-y-1">
                              {product.pros.map((pro: string, j: number) => (
                                <li key={j} className="flex items-start gap-2 text-sm">
                                  <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-accent" />
                                  <span>{pro}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}

                        {Array.isArray(product.cons) && product.cons.length > 0 && (
                          <div>
                            <h4 className="font-semibold text-sm mb-2 text-destructive">Cons</h4>
                            <ul className="space-y-1">
                              {product.cons.map((con: string, j: number) => (
                                <li key={j} className="flex items-start gap-2 text-sm">
                                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5 text-destructive" />
                                  <span>{con}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>

                      {product.user_reviews && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="font-semibold text-sm mb-2">User Reviews</h4>
                            <p className="text-sm text-muted-foreground">{product.user_reviews}</p>
                          </div>
                        </>
                      )}

                      {product.expert_opinions && (
                        <>
                          <Separator />
                          <div>
                            <h4 className="font-semibold text-sm mb-2">Expert Opinions</h4>
                            <p className="text-sm text-muted-foreground">{product.expert_opinions}</p>
                          </div>
                        </>
                      )}

                      {product.recommended_for && (
                        <>
                          <Separator />
                          <div className="p-3 bg-accent/10 border border-accent/20 rounded-lg">
                            <h4 className="font-semibold text-sm mb-1">Best For:</h4>
                            <p className="text-sm">{product.recommended_for}</p>
                          </div>
                        </>
                      )}
                    </CardContent>
                  </Card>
                ))}

                {researchData.research_findings?.reasoning && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="font-serif text-lg">Research Methodology</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.research_findings.reasoning)}
                    </CardContent>
                  </Card>
                )}
              </TabsContent>

              <TabsContent value="pricing" className="space-y-4">
                {researchData.pricing_data?.recommendations && (
                  <Card className="border-border bg-accent/5">
                    <CardHeader>
                      <CardTitle className="font-serif flex items-center gap-2">
                        <ShoppingCart className="w-5 h-5" />
                        Purchasing Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.pricing_data.recommendations)}
                    </CardContent>
                  </Card>
                )}

                {pricingProducts.map((product: any, i: number) => (
                  <Card key={i} className="border-border">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div>
                          <CardTitle className="font-serif">{product.product_name}</CardTitle>
                          {product.price_range && (
                            <Badge variant="outline" className="mt-2">{product.price_range}</Badge>
                          )}
                        </div>
                      </div>
                      {product.best_deal && (
                        <CardDescription className="mt-2 text-accent">{product.best_deal}</CardDescription>
                      )}
                    </CardHeader>
                    <CardContent>
                      <ScrollArea className="w-full">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Retailer</TableHead>
                              <TableHead>Price</TableHead>
                              <TableHead>Availability</TableHead>
                              <TableHead>Deal</TableHead>
                              <TableHead>Shipping</TableHead>
                              <TableHead></TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {Array.isArray(product.retailers) && product.retailers.map((retailer: any, j: number) => {
                              const isBestPrice = j === 0
                              return (
                                <TableRow key={j}>
                                  <TableCell className="font-medium">
                                    {retailer.retailer_name}
                                    {isBestPrice && <Badge className="ml-2 bg-accent text-accent-foreground text-xs">Best Price</Badge>}
                                  </TableCell>
                                  <TableCell className="font-semibold">{retailer.price}</TableCell>
                                  <TableCell>
                                    <Badge variant={retailer.availability === 'In Stock' ? 'default' : 'secondary'} className="text-xs">
                                      {retailer.availability}
                                    </Badge>
                                  </TableCell>
                                  <TableCell>
                                    {retailer.deal !== 'N/A' ? (
                                      <Badge variant="outline" className="text-accent border-accent">{retailer.deal}</Badge>
                                    ) : (
                                      <span className="text-muted-foreground text-sm">-</span>
                                    )}
                                  </TableCell>
                                  <TableCell className="text-sm text-muted-foreground">{retailer.shipping_info}</TableCell>
                                  <TableCell>
                                    {retailer.purchase_link && (
                                      <Button variant="outline" size="sm" asChild>
                                        <a href={retailer.purchase_link} target="_blank" rel="noopener noreferrer">
                                          <ExternalLink className="w-4 h-4" />
                                        </a>
                                      </Button>
                                    )}
                                  </TableCell>
                                </TableRow>
                              )
                            })}
                          </TableBody>
                        </Table>
                      </ScrollArea>
                    </CardContent>
                  </Card>
                ))}
              </TabsContent>

              <TabsContent value="report" className="space-y-4">
                {researchData.report_info?.report_title && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="text-2xl font-serif">{researchData.report_info.report_title}</CardTitle>
                    </CardHeader>
                  </Card>
                )}

                {researchData.report_info?.executive_summary && (
                  <Card className="border-border">
                    <CardHeader>
                      <CardTitle className="font-serif">Executive Summary</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.report_info.executive_summary)}
                    </CardContent>
                  </Card>
                )}

                {reportSections.map((section: any, i: number) => (
                  <Card key={i} className="border-border">
                    <CardHeader>
                      <CardTitle className="font-serif text-lg">{section.section_title}</CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(section.content ?? '')}
                    </CardContent>
                  </Card>
                ))}

                {researchData.report_info?.recommendations && (
                  <Card className="border-border bg-accent/5">
                    <CardHeader>
                      <CardTitle className="font-serif flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-accent" />
                        Final Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      {renderMarkdown(researchData.report_info.recommendations)}
                    </CardContent>
                  </Card>
                )}

                {pdfUrl && (
                  <Card className="border-border border-accent/50 bg-accent/5">
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold mb-1">Complete Research Report</h4>
                          <p className="text-sm text-muted-foreground">Download the full PDF report with all findings and analysis</p>
                        </div>
                        <Button onClick={downloadPDF} className="bg-accent hover:bg-accent/90 gap-2">
                          <Download className="w-4 h-4" />
                          Download PDF
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </TabsContent>
            </Tabs>
          </div>
        )}

        {/* Agent Status */}
        <Card className="mt-8 border-border">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-serif">Powered By AI Agents</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {AGENTS.map((agent) => (
                <div key={agent.id} className="flex items-start gap-2 p-2 rounded-lg border border-border">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${
                    activeAgentId === agent.id ? 'bg-accent animate-pulse' : 'bg-muted'
                  }`} />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold truncate">{agent.name}</p>
                    <p className="text-xs text-muted-foreground truncate">{agent.purpose}</p>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
