"use client";

import * as React from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import { generateSummaryAction, askQuestionAction } from './actions';
import { Header } from '@/components/layout/header';
import { Check, Copy, Download, FileText, Loader2, UploadCloud, X, MessageSquare, BookOpen } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';

export default function Home() {
  const [file, setFile] = React.useState<File | null>(null);
  const [fileUrl, setFileUrl] = React.useState<string | null>(null);
  const [summary, setSummary] = React.useState<string | null>(null);
  const [isLoadingSummary, setIsLoadingSummary] = React.useState(false);
  const [isLoadingAnswer, setIsLoadingAnswer] = React.useState(false);
  const [isCopied, setIsCopied] = React.useState(false);
  const [question, setQuestion] = React.useState('');
  const [answer, setAnswer] = React.useState<string | null>(null);

  const fileInputRef = React.useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'application/pdf') {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a valid PDF file.',
        });
        return;
      }
      setFile(selectedFile);
      setFileUrl(URL.createObjectURL(selectedFile));
      setSummary(null);
      setAnswer(null);
      setQuestion('');
    }
  };

  const handleDragOver = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
  };

  const handleDrop = (e: React.DragEvent<HTMLLabelElement>) => {
    e.preventDefault();
    e.stopPropagation();
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      if (droppedFile.type !== 'application/pdf') {
        toast({
          variant: 'destructive',
          title: 'Invalid File Type',
          description: 'Please upload a valid PDF file.',
        });
        return;
      }
      setFile(droppedFile);
      setFileUrl(URL.createObjectURL(droppedFile));
      setSummary(null);
      setAnswer(null);
      setQuestion('');
    }
  };
  
  const handleGenerateSummary = async () => {
    if (!file) return;

    setIsLoadingSummary(true);
    setSummary(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const pdfDataUri = reader.result as string;
      const result = await generateSummaryAction({ pdfDataUri });

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Summarization Failed',
          description: result.error,
        });
      } else {
        setSummary(result.summary ?? null);
      }
      setIsLoadingSummary(false);
    };
    reader.onerror = () => {
      toast({
        variant: 'destructive',
        title: 'File Read Error',
        description: 'Could not read the selected file.',
      });
      setIsLoadingSummary(false);
    };
  };

  const handleAskQuestion = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!file || !question) return;

    setIsLoadingAnswer(true);
    setAnswer(null);

    const reader = new FileReader();
    reader.readAsDataURL(file);
    reader.onload = async () => {
      const pdfDataUri = reader.result as string;
      const result = await askQuestionAction({ pdfDataUri, question });

      if (result.error) {
        toast({
          variant: 'destructive',
          title: 'Failed to get answer',
          description: result.error,
        });
      } else {
        setAnswer(result.answer ?? null);
      }
      setIsLoadingAnswer(false);
    };
    reader.onerror = () => {
        toast({
            variant: 'destructive',
            title: 'File Read Error',
            description: 'Could not read the selected file.',
        });
        setIsLoadingAnswer(false);
    };
  };

  const handleCopy = (textToCopy: string | null) => {
    if (!textToCopy) return;
    navigator.clipboard.writeText(textToCopy);
    setIsCopied(true);
    setTimeout(() => setIsCopied(false), 2000);
  };

  const handleDownload = () => {
    if (!summary) return;
    const blob = new Blob([summary], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'summary.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };
  
  const handleRemoveFile = () => {
    setFile(null);
    setFileUrl(null);
    setSummary(null);
    setAnswer(null);
    if(fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  }

  return (
    <>
      <Header />
      <main className="flex-1 container mx-auto p-4 md:p-8">
        <div className="grid gap-12 md:grid-cols-2">
          <div className="flex flex-col gap-4">
            <h1 className="text-3xl font-bold tracking-tight">Upload your PDF</h1>
            <p className="text-muted-foreground">
              Let our AI read your document, provide a summary, and answer your questions.
            </p>
            {!file && (
              <Card>
                <CardContent className="p-6">
                  <label
                    htmlFor="file-upload"
                    className="relative flex flex-col items-center justify-center w-full h-64 border-2 border-dashed rounded-lg cursor-pointer bg-card hover:bg-muted transition-colors"
                    onDragOver={handleDragOver}
                    onDrop={handleDrop}
                  >
                    <div className="flex flex-col items-center justify-center pt-5 pb-6 text-center">
                      <UploadCloud className="w-10 h-10 mb-4 text-muted-foreground" />
                      <p className="mb-2 text-sm text-muted-foreground">
                        <span className="font-semibold text-primary-foreground">Click to upload</span> or drag and drop
                      </p>
                      <p className="text-xs text-muted-foreground">PDF files only</p>
                    </div>
                    <Input
                      ref={fileInputRef}
                      id="file-upload"
                      type="file"
                      className="hidden"
                      onChange={handleFileChange}
                      accept="application/pdf"
                    />
                  </label>
                </CardContent>
              </Card>
            )}

            {file && fileUrl && (
              <Card className="h-[calc(100vh-12rem)]">
                <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-muted-foreground" />
                        <span className="text-sm font-medium truncate">{file.name}</span>
                      </div>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={handleRemoveFile}
                        aria-label="Remove file"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    </div>
                </CardHeader>
                <CardContent className="h-[calc(100%-4rem)] p-0">
                    <iframe src={fileUrl} className="w-full h-full" title="PDF Preview"/>
                </CardContent>
              </Card>
            )}
          </div>

          <div className="flex flex-col gap-4">
             <h1 className="text-3xl font-bold tracking-tight">AI Output</h1>
             <div className="h-full">
                {!file && (
                    <div className="flex flex-col items-center justify-center h-full text-center border-2 border-dashed rounded-lg bg-card">
                        <FileText className="w-12 h-12 text-muted-foreground" />
                        <h3 className="mt-4 text-lg font-medium">Your results will appear here</h3>
                        <p className="mt-1 text-sm text-muted-foreground">Upload a PDF to get started.</p>
                    </div>
                )}
                {file && (
                <Tabs defaultValue="summary" className="w-full h-full flex flex-col">
                  <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="summary"><BookOpen className="mr-2"/>Summary</TabsTrigger>
                    <TabsTrigger value="qa"><MessageSquare className="mr-2"/>Q&A</TabsTrigger>
                  </TabsList>
                  <TabsContent value="summary" className="flex-1 flex flex-col">
                    <Button onClick={handleGenerateSummary} className="w-full mt-4" disabled={isLoadingSummary}>
                        {isLoadingSummary ? (
                        <>
                            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            Summarizing...
                        </>
                        ) : (
                        'Generate Summary'
                        )}
                    </Button>
                    <div className="mt-4 flex-1">
                        {isLoadingSummary && (
                            <Card className="h-full">
                            <CardHeader>
                                <Skeleton className="h-6 w-1/4" />
                                <Skeleton className="h-4 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-4">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                                <Skeleton className="h-4 w-full" />
                            </CardContent>
                            </Card>
                        )}
                        {!isLoadingSummary && summary && (
                            <Card className="h-full flex flex-col">
                            <CardHeader>
                                <CardTitle className="flex items-center justify-between">
                                Summary Result
                                <div className="flex items-center gap-2">
                                    <Button variant="outline" size="icon" onClick={() => handleCopy(summary)} aria-label="Copy summary">
                                    {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                    <Button variant="outline" size="icon" onClick={handleDownload} aria-label="Download summary">
                                    <Download className="h-4 w-4" />
                                    </Button>
                                </div>
                                </CardTitle>
                                <CardDescription>Generated by PDFigest AI</CardDescription>
                            </CardHeader>
                            <CardContent className="flex-1 overflow-y-auto">
                                <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
                                {summary.split('\n').map((paragraph, index) => (
                                    <p key={index}>{paragraph}</p>
                                ))}
                                </div>
                            </CardContent>
                            </Card>
                        )}
                        {!isLoadingSummary && !summary && (
                            <div className="flex flex-col items-center justify-center h-full text-center border-2 border-dashed rounded-lg bg-card">
                                <BookOpen className="w-12 h-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-medium">Generate a summary for your document</h3>
                                <p className="mt-1 text-sm text-muted-foreground">Click the button above to start.</p>
                            </div>
                        )}
                    </div>
                  </TabsContent>
                  <TabsContent value="qa" className="flex-1 flex flex-col gap-4">
                     <form onSubmit={handleAskQuestion} className="flex flex-col gap-4">
                        <Textarea 
                            placeholder="Ask a question about the PDF..."
                            value={question}
                            onChange={(e) => setQuestion(e.target.value)}
                            disabled={isLoadingAnswer}
                        />
                        <Button type="submit" className="w-full" disabled={!question || isLoadingAnswer}>
                        {isLoadingAnswer ? (
                            <>
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                                Getting Answer...
                            </>
                            ) : (
                            'Ask Question'
                            )}
                        </Button>
                    </form>
                     <div className="flex-1">
                        {isLoadingAnswer && (
                            <Card className="h-full">
                            <CardContent className="space-y-4 pt-6">
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-full" />
                                <Skeleton className="h-4 w-3/4" />
                            </CardContent>
                            </Card>
                        )}
                        {!isLoadingAnswer && answer && (
                            <Card className="h-full flex flex-col">
                                <CardHeader>
                                    <CardTitle className="flex items-center justify-between">
                                    Answer
                                    <Button variant="outline" size="icon" onClick={() => handleCopy(answer)} aria-label="Copy answer">
                                        {isCopied ? <Check className="h-4 w-4 text-green-500" /> : <Copy className="h-4 w-4" />}
                                    </Button>
                                    </CardTitle>
                                    <CardDescription>Based on: {question}</CardDescription>
                                </CardHeader>
                                <CardContent className="flex-1 overflow-y-auto">
                                    <div className="prose prose-sm dark:prose-invert max-w-none text-foreground">
                                        <p>{answer}</p>
                                    </div>
                                </CardContent>
                            </Card>
                        )}
                        {!isLoadingAnswer && !answer && (
                            <div className="flex flex-col items-center justify-center h-full text-center border-2 border-dashed rounded-lg bg-card">
                                <MessageSquare className="w-12 h-12 text-muted-foreground" />
                                <h3 className="mt-4 text-lg font-medium">Ask a question about your document</h3>
                                <p className="mt-1 text-sm text-muted-foreground">Type your question above and get an AI-powered answer.</p>
                            </div>
                        )}
                     </div>
                  </TabsContent>
                </Tabs>
                )}
              </div>
          </div>
        </div>
      </main>
    </>
  );
}
