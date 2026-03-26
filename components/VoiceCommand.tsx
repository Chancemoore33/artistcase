'use client'

import React, { useState, useEffect, useRef, useCallback } from 'react'

interface VoiceCommandProps {
  onCommand?: (command: string) => void
  enabled?: boolean
  className?: string
}

const VoiceCommand: React.FC<VoiceCommandProps> = ({
  onCommand,
  enabled = true,
  className = '',
}) => {
  const [isListening, setIsListening] = useState(false)
  const [transcript, setTranscript] = useState('')
  const [isSupported, setIsSupported] = useState(false)
  const recognitionRef = useRef<any>(null)

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const SpeechRecognition =
        (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition

      if (SpeechRecognition) {
        setIsSupported(true)
        const recognition = new SpeechRecognition()
        recognition.continuous = false
        recognition.interimResults = true
        recognition.lang = 'en-US'

        recognition.onstart = () => {
          setIsListening(true)
        }

        recognition.onresult = (event: any) => {
          const current = event.resultIndex
          const transcript = event.results[current][0].transcript
          setTranscript(transcript)

          if (event.results[current].isFinal) {
            if (onCommand) {
              onCommand(transcript.trim().toLowerCase())
            }
            setIsListening(false)
          }
        }

        recognition.onerror = (event: any) => {
          // Speech recognition error - handled gracefully
          setIsListening(false)
        }

        recognition.onend = () => {
          setIsListening(false)
        }

        recognitionRef.current = recognition
      }
    }
  }, [onCommand])

  const startListening = useCallback(() => {
    if (recognitionRef.current && enabled && isSupported) {
      try {
        recognitionRef.current.start()
      } catch (error) {
        // Error starting recognition - handled gracefully
      }
    }
  }, [enabled, isSupported])

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop()
    }
  }, [])

  if (!isSupported) {
    return null
  }

  return (
    <button
      onClick={isListening ? stopListening : startListening}
      disabled={!enabled}
      className={`relative p-3 rounded-full transition-all duration-300 ${
        isListening
          ? 'bg-red-600 animate-pulse-glow scale-110'
          : 'bg-purple-600 active:bg-purple-700 active:scale-95'
      } ${className} touch-manipulation`}
      aria-label={isListening ? 'Stop voice command' : 'Start voice command'}
      title={isListening ? 'Stop listening' : 'Start voice command'}
    >
      <svg
        className="w-6 h-6 text-white"
        fill="none"
        stroke="currentColor"
        viewBox="0 0 24 24"
      >
        {isListening ? (
          <>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M9 10a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1h-4a1 1 0 01-1-1v-4z"
            />
          </>
        ) : (
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M19 11a7 7 0 01-7 7m0 0a7 7 0 01-7-7m7 7v4m0 0H8m4 0h4m-4-8a3 3 0 01-3-3V5a3 3 0 116 0v6a3 3 0 01-3 3z"
          />
        )}
      </svg>
      {isListening && transcript && (
        <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 px-3 py-1 bg-black bg-opacity-80 rounded-lg text-white text-xs whitespace-nowrap animate-fade-in-up">
          {transcript}
        </div>
      )}
      {isListening && (
        <div className="absolute inset-0 rounded-full border-2 border-white border-opacity-50 animate-ping" />
      )}
    </button>
  )
}

export default VoiceCommand
