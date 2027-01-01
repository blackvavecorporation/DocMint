'use client';

import { useState, useEffect } from 'react';
import { Examples } from '@/components/examples';

import { TemplateCard } from '@/components/template-card';
import { Button } from '@/components/ui/button';

import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Download, Zap, Sparkles, FileText, Loader2 } from 'lucide-react';

interface PublicTemplate {
  id: string;
  name: string;
  slug: string;
  description?: string;
  documentCategory?: string;
  category?: string;
  thumbnail?: string;
}

export default function InstantDownloadPage() {
  const [sampleMode, setSampleMode] = useState(false);
  const [unavailable, setUnavailable] = useState(false);
  const [templates, setTemplates] = useState<PublicTemplate[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [categories, setCategories] = useState<string[]>([]);

  useEffect(() => {
    const fetchTemplates = async () => {
      try {
        const res = await fetch('/api/templates?type=PUBLIC&isPremium=false&pageSize=50');
        const data = await res.json();
        if (!res.ok || !data.success) throw new Error('Library unavailable');
        if (data.success) {
          setSampleMode(Boolean(data.usingFallback));
          setTemplates(data.data || []);
          const cats = [...new Set<string>(data.data.map((t: PublicTemplate) => t.documentCategory || t.category).filter((v: unknown) => typeof v === 'string' && v))];
          setCategories(cats);
        }
      } catch (err) {
        setUnavailable(true);
        console.error('Failed to load templates:', err);
      } finally {
        setIsLoading(false);
      }
    };
    const timer = setTimeout(fetchTemplates, 0);
    return () => clearTimeout(timer);
  }, []);

  const filteredTemplates = templates.filter((t) => {
    const matchesSearch = t.name.toLowerCase().includes(search.toLowerCase());
    const matchesCategory = category === 'all' || (t.documentCategory || t.category) === category;
    return matchesSearch && matchesCategory;
  });

  return (
    <div className="min-h-[calc(100vh-4rem)]">
      {/* Hero */}
      <section className="bg-gradient-to-br from-blue-600 to-purple-700 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <Badge variant="secondary" size="lg" className="mb-4 bg-white/20 text-white border-0">
            <Zap className="w-4 h-4 mr-1" />
            No Login Required
          </Badge>
          <h1 className="text-4xl md:text-5xl font-bold mb-4">
            Download a single document
          </h1>
          <p className="text-xl text-blue-100 max-w-2xl mx-auto mb-8">
            Choose a template, fill the form, pay ₹9, and download your document instantly. No signup needed.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <div className="flex items-center space-x-2 text-blue-100">
              <FileText className="w-5 h-5" />
              <span>{templates.length > 0 ? `${templates.length} Templates` : 'Preview before payment'}</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-100">
              <Download className="w-5 h-5" />
              <span>PDF & DOCX</span>
            </div>
            <div className="flex items-center space-x-2 text-blue-100">
              <Sparkles className="w-5 h-5" />
              <span>Live preview</span>
            </div>
          </div>
        </div>
      </section>

      {/* Search & Filters */}
      <section className="border-b border-gray-200 bg-white sticky top-16 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="md:w-64 shrink-0">
              <Input
                aria-label="Search templates"
                placeholder="Search templates..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full"
              />
            </div>
            <div className="flex min-w-0 gap-2 overflow-x-auto pb-2">
              <Button
                variant={category === 'all' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setCategory('all')}
              >
                All
              </Button>
              {categories.map((cat) => (
                <Button
                  key={cat}
                  variant={category === cat ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setCategory(cat)}
                >
                  {cat}
                </Button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Template Grid */}
      <section className="py-8 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {sampleMode && !unavailable && <p role="status" className="mb-5 rounded-xl bg-blue-50 px-4 py-3 text-sm text-blue-800"><strong>Sample library</strong> &middot; The live catalog is offline. You can explore examples, but saving and checkout may be unavailable.</p>}
          {isLoading ? (
            <div className="flex items-center justify-center py-20">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
            </div>
          ) : filteredTemplates.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
              {filteredTemplates.map(template => (
                <TemplateCard key={template.id} template={template}
                  category={template.documentCategory || template.category || 'General'}
                  href={'/instant/' + template.slug} instant />
              ))}
            </div>
          ) : (
            unavailable ? <><p role="status" className="rounded-xl bg-blue-50 p-5">Instant downloads are temporarily unavailable. These examples are for preview only. <button className="underline" onClick={() => location.reload()}>Retry</button></p><Examples/></> :
            <div className="text-center py-20">
              <FileText className="w-16 h-16 text-gray-300 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 mb-2">No templates found</h3>
              <p className="text-gray-500">Try a different search or category</p>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
