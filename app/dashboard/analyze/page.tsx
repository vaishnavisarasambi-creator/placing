"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { analyzeJD } from "@/lib/analysisEngine";
import { saveAnalysis } from "@/lib/historyManager";
import { FileText, Building2, Briefcase, Sparkles, AlertTriangle } from "lucide-react";

const MIN_JD_LENGTH = 200;

export default function AnalyzePage() {
  const router = useRouter();
  const [company, setCompany] = useState("");
  const [role, setRole] = useState("");
  const [jdText, setJdText] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  const handleAnalyze = async () => {
    if (!jdText.trim()) return;

    setIsAnalyzing(true);

    // Simulate a brief delay for better UX
    await new Promise((resolve) => setTimeout(resolve, 500));

    const analysis = analyzeJD(jdText, company, role);
    saveAnalysis(company, role, jdText, analysis);

    router.push("/dashboard/results");
  };

  const isFormValid = jdText.trim().length > 0;
  const isJdTooShort = jdText.length > 0 && jdText.length < MIN_JD_LENGTH;

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900">
          Analyze Job Description
        </h1>
        <p className="text-slate-600 mt-2">
          Paste a job description to get personalized preparation plan, skill
          analysis, and interview questions.
        </p>
      </div>

      <Card className="border-0 shadow-lg shadow-slate-200/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-slate-900">
            <Sparkles className="h-5 w-5 text-[hsl(245,58%,51%)]" />
            Job Details
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="company" className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-slate-500" />
                Company Name
              </Label>
              <Input
                id="company"
                placeholder="e.g., Google, Microsoft, Amazon"
                value={company}
                onChange={(e) => setCompany(e.target.value)}
                className="h-12"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="role" className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-slate-500" />
                Job Role
              </Label>
              <Input
                id="role"
                placeholder="e.g., Software Engineer, Full Stack Developer"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="h-12"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="jd" className="flex items-center gap-2">
              <FileText className="h-4 w-4 text-slate-500" />
              Job Description
              <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="jd"
              placeholder="Paste the complete job description here... Include requirements, skills needed, and responsibilities for better analysis."
              value={jdText}
              onChange={(e) => setJdText(e.target.value)}
              className="min-h-[300px] resize-none"
              required
            />
            <p className="text-sm text-slate-500">
              {jdText.length} characters{" "}
              {jdText.length > 800 && (
                <span className="text-green-600 font-medium">
                  ✓ Detailed JD detected (+10 readiness points)
                </span>
              )}
            </p>
            
            {isJdTooShort && (
              <Alert className="mt-2 bg-amber-50 border-amber-200">
                <AlertTriangle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  This JD is too short to analyze deeply. Paste full JD for better output.
                </AlertDescription>
              </Alert>
            )}
          </div>

          <Button
            onClick={handleAnalyze}
            disabled={!isFormValid || isAnalyzing}
            className="w-full h-12 bg-[hsl(245,58%,51%)] hover:bg-[hsl(245,58%,45%)] text-white text-lg"
          >
            {isAnalyzing ? (
              <>
                <div className="mr-2 h-5 w-5 animate-spin rounded-full border-2 border-white border-t-transparent" />
                Analyzing...
              </>
            ) : (
              <>
                <Sparkles className="mr-2 h-5 w-5" />
                Analyze & Generate Plan
              </>
            )}
          </Button>
        </CardContent>
      </Card>

      <div className="mt-8 grid gap-4 md:grid-cols-3">
        {[
          {
            title: "Skill Extraction",
            desc: "Automatically detects skills from the JD across 6 categories",
          },
          {
            title: "Preparation Checklist",
            desc: "Round-wise checklist tailored to detected requirements",
          },
          {
            title: "7-Day Study Plan",
            desc: "Personalized plan adapting to your skill gaps",
          },
        ].map((feature) => (
          <div
            key={feature.title}
            className="p-4 rounded-xl bg-white/50 border border-slate-200/60"
          >
            <h3 className="font-semibold text-slate-900">{feature.title}</h3>
            <p className="text-sm text-slate-600 mt-1">{feature.desc}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
