import {
  BarChart3,
  Check,
  FileText,
  Mail,
  PenTool,
  Share2,
  ShoppingBag,
  Terminal,
} from "lucide-react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export function FeatureTabs() {
  return (
    <Tabs defaultValue="documents" className="w-full">
      <TabsList className="mb-8 grid h-auto w-full grid-cols-1 gap-1 sm:grid-cols-3">
        <TabsTrigger value="documents" className="py-3 text-sm sm:text-base">
          <FileText aria-hidden="true" className="size-4" />
          <span>Document Intelligence</span>
        </TabsTrigger>
        <TabsTrigger value="content" className="py-3 text-sm sm:text-base">
          <PenTool aria-hidden="true" className="size-4" />
          <span>Content Generation</span>
        </TabsTrigger>
        <TabsTrigger value="analytics" className="py-3 text-sm sm:text-base">
          <BarChart3 aria-hidden="true" className="size-4" />
          <span>AI Analytics</span>
        </TabsTrigger>
      </TabsList>

      <TabsContent value="documents" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">AI Document Intelligence</CardTitle>
            <CardDescription className="text-base">
              Transform how your team extracts knowledge from internal documents
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-3 text-base font-semibold text-foreground">
                Key Capabilities
              </h4>
              <ul className="space-y-2.5 text-sm text-muted-foreground">
                {[
                  "Upload and process PDF, DOCX, and TXT files with AI-powered extraction",
                  "Automatic summarization and structured key-point extraction",
                  "Semantic search for accurate context retrieval across large libraries",
                  "Chat with documents using Retrieval Augmented Generation (RAG)",
                  "Role-based library permissions synced with your workspace",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2.5">
                    <Check
                      aria-hidden="true"
                      className="mt-0.5 size-4 shrink-0 text-success"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-5">
              <h4 className="mb-1.5 text-sm font-semibold text-foreground">
                Use Cases
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Built for legal contract review, research paper synthesis,
                compliance audits, and searchable internal knowledge bases.
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="content" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">AI Content Generation</CardTitle>
            <CardDescription className="text-base">
              Publish consistent, localized content directly to EmDash CMS
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-3 text-base font-semibold text-foreground">
                Content Types
              </h4>
              <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
                {[
                  {
                    icon: FileText,
                    title: "Blog Posts",
                    desc: "SEO-ready articles with structured headings and customizable tone.",
                  },
                  {
                    icon: Mail,
                    title: "Lifecycle Emails",
                    desc: "Onboarding and release campaigns with clear calls to action.",
                  },
                  {
                    icon: Share2,
                    title: "Social Distribution",
                    desc: "Concise launch threads tailored for each channel.",
                  },
                  {
                    icon: ShoppingBag,
                    title: "Product Copy",
                    desc: "Clear feature summaries and benefit-first landing sections.",
                  },
                ].map(({ icon: Icon, title, desc }) => (
                  <div
                    key={title}
                    className="rounded-lg border border-border bg-background p-4"
                  >
                    <div className="mb-2 flex items-center gap-2 font-semibold text-foreground">
                      <Icon aria-hidden="true" className="size-4 text-accent" />
                      <h5>{title}</h5>
                    </div>
                    <p className="text-sm text-muted-foreground">{desc}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-5">
              <h4 className="mb-1.5 text-sm font-semibold text-foreground">
                Customization Options
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Control tone, reading level, length, and target locale while
                keeping editorial approvals inside EmDash draft revisions.
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>

      <TabsContent value="analytics" className="mt-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">AI Analytics</CardTitle>
            <CardDescription className="text-base">
              Turn plain-language questions into verified charts and summaries
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div>
              <h4 className="mb-3 text-base font-semibold text-foreground">
                Natural Language Queries
              </h4>
              <div className="space-y-3">
                {[
                  {
                    q: '"Show user growth over the last 30 days"',
                    a: "Generates time-series chart with daily activation deltas",
                  },
                  {
                    q: '"Which features are most used by paid workspaces?"',
                    a: "Produces ranked adoption breakdown by plan tier",
                  },
                  {
                    q: '"Forecast credit usage for next quarter"',
                    a: "Builds trend projection with confidence bounds",
                  },
                ].map(({ q, a }) => (
                  <div
                    key={q}
                    className="rounded-lg border border-border bg-secondary/40 p-4"
                  >
                    <p className="mb-1 flex items-center gap-2 font-mono text-xs font-medium text-accent sm:text-sm">
                      <Terminal
                        aria-hidden="true"
                        className="size-3.5 shrink-0"
                      />
                      <span>{q}</span>
                    </p>
                    <p className="text-xs text-muted-foreground">→ {a}</p>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-lg border border-border bg-muted/40 p-5">
              <h4 className="mb-1.5 text-sm font-semibold text-foreground">
                Safety & Governance
              </h4>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Every query runs read-only with strict schema validation and
                inherits your existing role-based access controls.
              </p>
            </div>
          </CardContent>
        </Card>
      </TabsContent>
    </Tabs>
  );
}
