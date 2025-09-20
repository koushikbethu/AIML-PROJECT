import { useState, useCallback, useRef } from 'react';
import { apiService } from '../services/api';

export interface TextToSpeechHook {
  isPlaying: boolean;
  isLoading: boolean;
  speak: (text: string) => Promise<void>;
  stop: () => void;
  error: string | null;
}

export const useTextToSpeech = (): TextToSpeechHook => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const speak = useCallback(async (text: string) => {
    setIsLoading(true);
    setError(null);

    try {
      // Stop any currently playing audio
      if (audioElementRef.current) {
        audioElementRef.current.pause();
        audioElementRef.current = null;
      }

      // Get TTS audio from backend
      const response = await apiService.getQuestionAudio(text);
      
      if (response.success) {
        // For now, use browser's built-in speech synthesis as fallback
        // In production, you'd use the actual audio URL from the backend
        
        if ('speechSynthesis' in window) {
          const utterance = new SpeechSynthesisUtterance(text);
          
          // Configure voice settings
          utterance.rate = 0.9;
          utterance.pitch = 1.0;
          utterance.volume = 0.8;
          
          // Try to find a good voice
          const voices = speechSynthesis.getVoices();
          const preferredVoice = voices.find(voice => 
            voice.name.includes('Google') || 
            voice.name.includes('Microsoft') ||
            voice.lang.startsWith('en')
          );
          
          if (preferredVoice) {
            utterance.voice = preferredVoice;
          }

          utterance.onstart = () => {
            setIsPlaying(true);
            setIsLoading(false);
          };

          utterance.onend = () => {
            setIsPlaying(false);
          };

          utterance.onerror = (event) => {
            setIsPlaying(false);
            setIsLoading(false);
            setError(`Speech synthesis error: ${event.error}`);
          };

          speechSynthesis.speak(utterance);
        } else {
          // Fallback: Create audio element if backend provides actual audio URL
          // This would be used when you have real TTS service
          /*
          const audio = new Audio(response.audio_url);
          audioElementRef.current = audio;
          
          audio.onplay = () => setIsPlaying(true);
          audio.onended = () => setIsPlaying(false);
          audio.onerror = () => {
            setIsPlaying(false);
            setError('Audio playback failed');
          };
          
          await audio.play();
          */
          
          setError('Speech synthesis not supported in this browser');
          setIsLoading(false);
        }
      } else {
        throw new Error('TTS service failed');
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'TTS error occurred');
      setIsLoading(false);
    }
  }, []);

  const stop = useCallback(() => {
    if ('speechSynthesis' in window) {
      speechSynthesis.cancel();
    }
    
    if (audioElementRef.current) {
      audioElementRef.current.pause();
      audioElementRef.current = null;
    }
    
    setIsPlaying(false);
  }, []);

  return {
    isPlaying,
    isLoading,
    speak,
    stop,
    error,
  };
};
