/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Layout, Newspaper, Share2, Package, Loader2, AlertCircle, ArrowRight } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { generateImage } from './services/geminiService';
import { BrandProject, MediumImage, GenerationStatus } from './types';

export default function App() {
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<GenerationStatus>('idle');
  const [project, setProject] = useState<BrandProject | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!description.trim()) return;

    setStatus('generating-master');
    setError(null);
    
    try {
      // 1. Generate Master Product Shot
      const masterPrompt = `A high-end, professional studio product photograph of ${description}. Minimalist clean background, cinematic lighting, ultra-detailed, 8k resolution. NO PEOPLE in the shot. Only the product.`;
      const masterUrl = await generateImage(masterPrompt);
      
      const newProject: BrandProject = {
        id: Date.now().toString(),
        productDescription: description,
        masterImage: masterUrl,
        mediums: [
          { type: 'product', label: 'Master Shot', url: masterUrl, prompt: masterPrompt }
        ]
      };
      setProject(newProject);
      setStatus('generating-mediums');

      // 2. Generate Mediums using Master as reference
      const mediumConfigs = [
        { 
          type: 'billboard' as const, 
          label: 'City Billboard', 
          prompt: `A massive outdoor digital billboard in a busy modern city intersection at dusk. The billboard features a professional advertisement for the product shown in the reference image. The product should look identical to the reference. High contrast, urban atmosphere. NO PEOPLE in the entire image.`
        },
        { 
          type: 'newspaper' as const, 
          label: 'Newspaper Ad', 
          prompt: `A full-page advertisement in a premium printed newspaper. The ad features the product from the reference image. The product is the central focus. High-quality print texture, elegant typography layout. NO PEOPLE in the image.`
        },
        { 
          type: 'social' as const, 
          label: 'Social Media Post', 
          prompt: `A clean, aesthetic social media product post layout. The product from the reference image is placed on a stylish marble countertop with soft natural sunlight. Minimalist lifestyle photography style. NO PEOPLE in the shot.`
        }
      ];

      const generatedMediums: MediumImage[] = [newProject.mediums[0]];

      for (const config of mediumConfigs) {
        try {
          const url = await generateImage(config.prompt, masterUrl);
          generatedMediums.push({
            ...config,
            url
          });
          // Update project incrementally
          setProject(prev => prev ? { ...prev, mediums: [...generatedMediums] } : null);
        } catch (err) {
          console.error(`Failed to generate ${config.label}:`, err);
        }
      }

      setStatus('completed');
    } catch (err: any) {
      setError(err.message || 'Failed to generate brand assets');
      setStatus('error');
    }
  };

  return (
    <div className="min-h-screen bg-[#E4E3E0] text-[#141414] font-sans selection:bg-[#141414] selection:text-[#E4E3E0]">
      {/* Header */}
      <header className="border-b border-[#141414] p-6 flex justify-between items-center">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-[#141414] flex items-center justify-center rounded-sm">
            <Sparkles className="text-[#E4E3E0] w-6 h-6" />
          </div>
          <h1 className="text-2xl font-bold tracking-tighter uppercase italic font-serif">Brand Builder</h1>
        </div>
        <div className="text-xs font-mono opacity-50 uppercase tracking-widest">
          Nano-Banana Engine / v1.0
        </div>
      </header>

      <main className="max-w-7xl mx-auto p-6 grid grid-cols-1 lg:grid-cols-[400px_1fr] gap-8">
        {/* Sidebar Controls */}
        <section className="space-y-8">
          <div className="bg-white border border-[#141414] p-6 shadow-[4px_4px_0px_0px_#141414]">
            <h2 className="text-sm font-mono uppercase mb-4 flex items-center gap-2">
              <Package size={16} /> Product Definition
            </h2>
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe your product (e.g., A sleek matte black espresso machine with copper accents...)"
              className="w-full h-32 p-3 bg-[#F5F5F3] border border-[#141414] focus:outline-none focus:ring-2 focus:ring-[#141414]/10 resize-none font-mono text-sm"
              disabled={status === 'generating-master' || status === 'generating-mediums'}
            />
            <button
              onClick={handleGenerate}
              disabled={!description.trim() || status === 'generating-master' || status === 'generating-mediums'}
              className="w-full mt-4 bg-[#141414] text-[#E4E3E0] py-4 px-6 flex items-center justify-center gap-2 hover:bg-[#2a2a2a] transition-colors disabled:opacity-50 disabled:cursor-not-allowed group"
            >
              {status === 'generating-master' || status === 'generating-mediums' ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  <span>Imagining...</span>
                </>
              ) : (
                <>
                  <Sparkles size={20} className="group-hover:scale-110 transition-transform" />
                  <span className="font-bold uppercase tracking-tight">Generate Brand Assets</span>
                </>
              )}
            </button>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-900 p-4 flex items-start gap-3 text-red-900">
              <AlertCircle className="shrink-0 mt-0.5" size={18} />
              <p className="text-sm font-medium">{error}</p>
            </div>
          )}

          <div className="border-t border-[#141414] pt-6 opacity-50">
            <h3 className="text-[10px] font-mono uppercase tracking-[0.2em] mb-4">Guidelines</h3>
            <ul className="text-xs space-y-2 font-mono">
              <li>• No people will be generated</li>
              <li>• Product consistency is prioritized</li>
              <li>• High-fidelity studio lighting</li>
              <li>• Multi-medium context mapping</li>
            </ul>
          </div>
        </section>

        {/* Main Display Area */}
        <section className="space-y-8">
          {status === 'idle' && !project && (
            <div className="h-[600px] border-2 border-dashed border-[#141414]/20 flex flex-col items-center justify-center text-[#141414]/40">
              <Package size={48} strokeWidth={1} className="mb-4" />
              <p className="font-serif italic text-xl">Waiting for your product vision...</p>
            </div>
          )}

          {(status !== 'idle' || project) && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <AnimatePresence mode="popLayout">
                {project?.mediums.map((medium, index) => (
                  <motion.div
                    key={medium.type + index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                    className="group relative bg-white border border-[#141414] overflow-hidden shadow-[4px_4px_0px_0px_#141414] hover:shadow-[8px_8px_0px_0px_#141414] transition-all"
                  >
                    <div className="aspect-square bg-[#F5F5F3] relative overflow-hidden">
                      <img
                        src={medium.url}
                        alt={medium.label}
                        className="w-full h-full object-cover grayscale-[0.2] group-hover:grayscale-0 transition-all duration-700"
                        referrerPolicy="no-referrer"
                      />
                      <div className="absolute top-4 left-4 bg-[#141414] text-[#E4E3E0] px-3 py-1 text-[10px] font-mono uppercase tracking-widest">
                        {medium.label}
                      </div>
                    </div>
                    <div className="p-4 border-t border-[#141414] flex justify-between items-center bg-white">
                      <div className="flex items-center gap-2">
                        {medium.type === 'product' && <Package size={14} />}
                        {medium.type === 'billboard' && <Layout size={14} />}
                        {medium.type === 'newspaper' && <Newspaper size={14} />}
                        {medium.type === 'social' && <Share2 size={14} />}
                        <span className="text-xs font-bold uppercase tracking-tight">{medium.label}</span>
                      </div>
                      <button 
                        onClick={() => window.open(medium.url, '_blank')}
                        className="p-2 hover:bg-[#F5F5F3] rounded-full transition-colors"
                      >
                        <ArrowRight size={14} />
                      </button>
                    </div>
                  </motion.div>
                ))}
                
                {status === 'generating-mediums' && (
                   <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="aspect-square border border-[#141414] border-dashed flex flex-col items-center justify-center bg-white/50"
                  >
                    <Loader2 className="animate-spin mb-2" size={24} />
                    <span className="text-[10px] font-mono uppercase tracking-widest">Generating Mediums...</span>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}
        </section>
      </main>

      {/* Footer */}
      <footer className="mt-20 border-t border-[#141414] p-8 text-center">
        <p className="text-[10px] font-mono uppercase tracking-[0.3em] opacity-40">
          Built with Gemini 2.5 Flash Image / Nano-Banana
        </p>
      </footer>
    </div>
  );
}
