"use client";

import { useEffect } from 'react';
import pptxgen from 'pptxgenjs';

interface Slide {
  headline: string;
  points: string[];
  notes: string;
}

interface PresentationData {
  title: string;
  slides: Slide[];
}

interface PresentationProps {
  data: PresentationData;
}

export default function Presentation({ data }: PresentationProps) {
  // Function to export presentation to PowerPoint
  const exportToPowerPoint = () => {
    try {
      // Create a new presentation
      const pres = new pptxgen();
      
      // Set presentation properties
      pres.author = 'Voice-to-Slide Generator';
      pres.company = 'AI-Powered Presentations';
      pres.title = data.title;
      
      // Title slide
      const titleSlide = pres.addSlide();
      titleSlide.addText(data.title, {
        x: 1,
        y: 2.5,
        w: 8,
        h: 1.5,
        fontSize: 36,
        bold: true,
        color: '1f2937',
        align: 'center'
      });
      titleSlide.addText('Generated from your voice recording', {
        x: 1,
        y: 4.5,
        w: 8,
        h: 0.8,
        fontSize: 18,
        color: '6b7280',
        align: 'center'
      });
      
      // Content slides
      data.slides.forEach((slide) => {
        const contentSlide = pres.addSlide();
        
        // Slide headline
        contentSlide.addText(slide.headline, {
          x: 0.5,
          y: 0.5,
          w: 9,
          h: 1,
          fontSize: 28,
          bold: true,
          color: '1f2937'
        });
        
        // Bullet points
        const bulletText = slide.points.map(point => `• ${point}`).join('\n');
        contentSlide.addText(bulletText, {
          x: 0.5,
          y: 1.8,
          w: 9,
          h: 4,
          fontSize: 18,
          color: '374151',
          lineSpacing: 24
        });
        
        // Speaker notes
        contentSlide.addNotes(slide.notes);
      });
      
      // Thank you slide
      const thankYouSlide = pres.addSlide();
      thankYouSlide.addText('Thank You', {
        x: 1,
        y: 2.5,
        w: 8,
        h: 1.5,
        fontSize: 36,
        bold: true,
        color: '1f2937',
        align: 'center'
      });
      thankYouSlide.addText('Questions?', {
        x: 1,
        y: 4.5,
        w: 8,
        h: 0.8,
        fontSize: 20,
        color: '6b7280',
        align: 'center'
      });
      thankYouSlide.addNotes('This is the conclusion slide. Thank your audience and open the floor for questions. Be prepared to elaborate on any of the key points covered in the presentation.');
      
      // Generate and download the PowerPoint file
      const fileName = `${data.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}_presentation.pptx`;
      pres.writeFile({ fileName });
      
    } catch (error) {
      console.error('Error exporting to PowerPoint:', error);
      alert('Failed to export PowerPoint. Please try again.');
    }
  };

  useEffect(() => {
    // Dynamically import and initialize Reveal.js after component mounts
    const initializeReveal = async () => {
      try {
        // Wait a bit to ensure DOM is fully rendered
        await new Promise(resolve => setTimeout(resolve, 100));
        
        // Check if Reveal is available globally
        if (typeof window !== 'undefined' && (window as any).Reveal) {
          const Reveal = (window as any).Reveal;
          
          // Initialize Reveal.js with configuration
          Reveal.initialize({
            controls: true,
            progress: true,
            center: true,
            hash: true,
            transition: 'slide',
            backgroundTransition: 'fade',
            theme: 'white',
            plugins: []
          });
        }
      } catch (error) {
        console.error('Error initializing Reveal.js:', error);
      }
    };

    initializeReveal();

    // Cleanup function
    return () => {
      if (typeof window !== 'undefined' && (window as any).Reveal) {
        try {
          (window as any).Reveal.destroy();
        } catch (error) {
          console.error('Error destroying Reveal.js:', error);
        }
      }
    };
  }, [data]);

  return (
    <div className="w-full h-screen">
      {/* Export Controls */}
      <div className="absolute top-4 right-4 z-50 flex gap-3">
        <button
          onClick={exportToPowerPoint}
          className="bg-green-600 text-white px-4 py-2 rounded-md hover:bg-green-700 transition-colors shadow-lg flex items-center gap-2"
          title="Export to PowerPoint"
        >
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
          </svg>
          Export PowerPoint
        </button>
      </div>
      
      <div className="reveal">
        <div className="slides">
          {/* Title slide */}
          <section>
            <h1 className="text-4xl font-bold mb-4">{data.title}</h1>
            <p className="text-lg text-gray-600">Generated from your voice recording</p>
            <aside className="notes">
              This is the title slide for the presentation: {data.title}. 
              Take a moment to introduce yourself and the topic.
            </aside>
          </section>

          {/* Content slides */}
          {data.slides.map((slide, index) => (
            <section key={index}>
              <h2 className="text-3xl font-semibold mb-6">{slide.headline}</h2>
              <ul className="text-left space-y-3">
                {slide.points.map((point, pointIndex) => (
                  <li key={pointIndex} className="text-lg">
                    {point}
                  </li>
                ))}
              </ul>
              <aside className="notes">
                {slide.notes}
              </aside>
            </section>
          ))}

          {/* Thank you slide */}
          <section>
            <h2 className="text-4xl font-bold">Thank You</h2>
            <p className="text-xl text-gray-600 mt-4">Questions?</p>
            <aside className="notes">
              This is the conclusion slide. Thank your audience and open the floor for questions.
              Be prepared to elaborate on any of the key points covered in the presentation.
            </aside>
          </section>
        </div>
      </div>
    </div>
  );
}
