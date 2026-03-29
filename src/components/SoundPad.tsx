"use client";
import { motion } from "framer-motion";
import { Upload, Music } from "lucide-react";

interface SoundPadProps {
  station: any;
  isEditMode: boolean;
  onUpload: (id: number, file: File) => void;
  onPlay: (url: string | null) => void;
  onNameChange: (id: number, newName: string) => void;
}

export default function SoundPad({ station, isEditMode, onUpload, onPlay, onNameChange }: SoundPadProps) {
  const hasSound = station.audio_url !== null && station.audio_url !== "";

  // Function to handle the click on the box
  const handleBoxClick = () => {
    if (!isEditMode && hasSound) {
      onPlay(station.audio_url);
    }
  };

  return (
    <motion.div
      whileTap={!isEditMode ? { scale: 0.95 } : {}}
      onClick={handleBoxClick}
      className={`relative rounded-2xl flex flex-col items-center justify-center h-full transition-all duration-300 shadow-xl border-b-4 border-black/40 p-2
        ${hasSound ? 'bg-gradient-to-br from-orange-500 to-orange-600 ring-1 ring-orange-300 shadow-orange-500/20' : 'bg-[#1a1a1a] text-gray-700 border-gray-900'}
        ${!isEditMode && hasSound ? 'cursor-pointer active:brightness-125' : 'cursor-default'}`}
    >
      {/* Station Number */}
      <span className={`text-4xl font-black mb-1 select-none pointer-events-none ${hasSound ? 'text-white' : 'text-gray-800'}`}>
        {station.id}
      </span>

      {/* Editable Name Field */}
      <div className="w-full" onClick={(e) => isEditMode && e.stopPropagation()}>
        {isEditMode ? (
          <input
            type="text"
            defaultValue={station.name}
            onBlur={(e) => onNameChange(station.id, e.target.value)}
            className="w-full bg-black/40 border border-white/20 rounded px-1 py-1 text-[10px] font-bold text-center text-white focus:outline-none focus:border-green-500"
            placeholder="Enter name..."
          />
        ) : (
          <span className={`block text-[10px] font-bold uppercase text-center leading-tight tracking-tight pointer-events-none ${hasSound ? 'text-white/90' : 'text-gray-600'}`}>
            {station.name}
          </span>
        )}
      </div>

      {/* Upload Action */}
      {isEditMode && (
        <label 
          onClick={(e) => e.stopPropagation()} 
          className="absolute top-2 right-2 p-2 bg-green-500 rounded-lg cursor-pointer shadow-lg hover:scale-110 active:scale-95 transition-all z-10"
        >
          <Upload size={14} className="text-black" />
          <input 
            type="file" 
            accept="audio/*" 
            className="hidden" 
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) onUpload(station.id, file);
            }} 
          />
        </label>
      )}

      {/* Active Sound Indicator */}
      {hasSound && !isEditMode && (
        <div className="absolute top-3 right-3 opacity-30 pointer-events-none">
          <Music size={12} className="text-white" />
        </div>
      )}
    </motion.div>
  );
}