import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import OpenAI from 'openai';

// Initialize Supabase client
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabase = createClient(supabaseUrl, supabaseKey);

// Initialize OpenAI client
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY!,
});

export async function POST(request: NextRequest) {
  try {
    // Step 1: Get the uploaded audio file from the request's FormData
    const formData = await request.formData();
    const audioFile = formData.get('audio') as File;

    if (!audioFile) {
      return NextResponse.json(
        { error: 'No audio file provided' },
        { status: 400 }
      );
    }

    // Validate file type
    const allowedTypes = ['audio/mp3', 'audio/wav', 'audio/m4a', 'audio/mpeg', 'audio/x-wav', 'audio/x-m4a'];
    if (!allowedTypes.includes(audioFile.type)) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload an MP3, WAV, or M4A file.' },
        { status: 400 }
      );
    }

    // Step 2: Generate a unique filename for the audio file
    const timestamp = Date.now();
    const fileExtension = audioFile.name.split('.').pop() || 'mp3';
    const uniqueFilename = `audio_${timestamp}.${fileExtension}`;

    // Step 3: Convert File to ArrayBuffer for Supabase upload
    const arrayBuffer = await audioFile.arrayBuffer();
    const uint8Array = new Uint8Array(arrayBuffer);

    // Step 4: Upload the file to the 'audio-uploads' bucket in Supabase Storage
    const { data: uploadData, error: uploadError } = await supabase.storage
      .from('audio-uploads')
      .upload(uniqueFilename, uint8Array, {
        contentType: audioFile.type,
        upsert: false
      });

    if (uploadError) {
      console.error('Supabase upload error:', uploadError);
      return NextResponse.json(
        { error: 'Failed to upload file to storage' },
        { status: 500 }
      );
    }

    // Step 5: Get the public URL of the uploaded file
    const { data: urlData } = supabase.storage
      .from('audio-uploads')
      .getPublicUrl(uniqueFilename);

    if (!urlData.publicUrl) {
      return NextResponse.json(
        { error: 'Failed to get public URL for uploaded file' },
        { status: 500 }
      );
    }

    // Step 6: Call the OpenAI Whisper API for transcription
    let transcription: string;
    try {
      const transcriptionResponse = await openai.audio.transcriptions.create({
        file: new File([uint8Array], uniqueFilename, { type: audioFile.type }),
        model: 'whisper-1',
        response_format: 'text'
      });
      transcription = transcriptionResponse;
    } catch (whisperError) {
      console.error('Whisper transcription error:', whisperError);
      return NextResponse.json(
        { error: 'Failed to transcribe audio file' },
        { status: 500 }
      );
    }

    // Step 7: Create a detailed prompt for the LLM
    const llmPrompt = `You are an expert presentation designer. Convert the following transcribed speech into a structured presentation.

TRANSCRIPTION:
"${transcription}"

INSTRUCTIONS:
1. Create a compelling presentation title based on the main topic
2. Generate exactly 5-7 slides that cover the key points from the transcription
3. Each slide should have:
   - A clear, engaging headline (max 8 words)
   - 3-5 bullet points that summarize the key information
   - Speaker notes that provide additional context and talking points

IMPORTANT: Return ONLY a valid JSON object in this exact format:
{
  "title": "Presentation Title Here",
  "slides": [
    {
      "headline": "Slide Headline",
      "points": [
        "First key point",
        "Second key point", 
        "Third key point"
      ],
      "notes": "Detailed speaker notes for this slide with additional context and talking points."
    }
  ]
}

Do not include any other text, explanations, or markdown formatting. Return only the JSON object.`;

    // Step 8: Call the LLM (using OpenAI GPT) to generate slide content
    let presentationData;
    try {
      const completionResponse = await openai.chat.completions.create({
        model: 'gpt-4o-mini',
        messages: [
          {
            role: 'system',
            content: 'You are a presentation design expert. Always respond with valid JSON only.'
          },
          {
            role: 'user',
            content: llmPrompt
          }
        ],
        temperature: 0.7,
        max_tokens: 2000
      });

      const responseContent = completionResponse.choices[0]?.message?.content;
      if (!responseContent) {
        throw new Error('No response from LLM');
      }

      // Step 9: Parse the AI's response to get the final JSON object
      presentationData = JSON.parse(responseContent);
      
      // Validate the structure
      if (!presentationData.title || !Array.isArray(presentationData.slides)) {
        throw new Error('Invalid presentation structure returned by LLM');
      }

    } catch (llmError) {
      console.error('LLM processing error:', llmError);
      return NextResponse.json(
        { error: 'Failed to generate presentation content' },
        { status: 500 }
      );
    }

    // Step 10: Clean up - optionally delete the uploaded file from storage
    // await supabase.storage.from('audio-uploads').remove([uniqueFilename]);

    // Step 11: Return the presentation JSON object with a 200 status
    return NextResponse.json(presentationData, { status: 200 });

  } catch (error) {
    console.error('Unexpected error in API route:', error);
    return NextResponse.json(
      { error: 'An unexpected error occurred while processing your request' },
      { status: 500 }
    );
  }
}
