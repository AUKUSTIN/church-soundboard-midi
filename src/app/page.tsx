"use client";
import { useState, useRef, useEffect } from "react";
import { supabase } from "../lib/supabase";
import SoundPad from "../components/SoundPad";
import { Settings, ShieldCheck, Square, Loader2 } from "lucide-react";

export default function WayOfTheCross() {
  const [isEditMode, setIsEditMode] = useState(false);
  const [pads, setPads] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isPlaying, setIsPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const fetchStations = async () => {
    const { data } = await supabase.from("stations").select("*").order("id");
    if (data) setPads(data);
    setLoading(false);
  };

  useEffect(() => { fetchStations(); }, []);

  const handleNameChange = async (id: number, newName: string) => {
    const { error } = await supabase.from("stations").update({ name: newName }).eq("id", id);
    if (!error) {
      setPads(prev => prev.map(p => p.id === id ? { ...p, name: newName } : p));
    }
  };

  const handleUpload = async (id: number, file: File) => {
    setLoading(true);
    const fileName = `audio-${id}-${Date.now()}.mp3`;
    const { data } = await supabase.storage.from("church-sounds").upload(fileName, file);
    if (data) {
      const { data: { publicUrl } } = supabase.storage.from("church-sounds").getPublicUrl(fileName);
      await supabase.from("stations").update({ audio_url: publicUrl }).eq("id", id);
      await fetchStations();
    }
    setLoading(false);
  };

  /** * OPTIMIZED AUDIO PLAYBACK
   * Reset, Preload, and Play for instant response
   */
  const handlePlay = (url: string | null) => {
    if (!url || isEditMode) return;

    // 1. Kill any currently playing audio immediately
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      audioRef.current.src = ""; // Clear source to free memory
    }

    try {
      // 2. Initialize new audio instance
      const newAudio = new Audio(url);
      
      // 3. APPLY PRELOAD: Tell the browser to load data ASAP
      newAudio.preload = "auto"; 
      audioRef.current = newAudio;
      
      // 4. Play with error handling for browser restrictions
      const playPromise = newAudio.play();
      
      if (playPromise !== undefined) {
        playPromise.catch(error => {
          console.error("Playback prevented by browser policy:", error);
        });
      }

      setIsPlaying(true);
      newAudio.onended = () => setIsPlaying(false);
      
    } catch (err) {
      console.error("Critical Audio Error:", err);
      setIsPlaying(false);
    }
  };

  const handleStopAudio = () => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.currentTime = 0;
      setIsPlaying(false);
    }
  };

  if (loading) return (
    <div className="fixed inset-0 bg-black flex items-center justify-center">
      <Loader2 className="animate-spin text-orange-500" size={40} />
    </div>
  );

  return (
    <main className="fixed inset-0 bg-black text-white flex flex-col p-4 overflow-hidden select-none">
      <header className="flex justify-between items-center mb-4 border-b border-white/10 pb-3">
        <div className="flex flex-col">
          <h1 className="text-xl font-black text-orange-500 italic uppercase tracking-tighter">Way of the Cross</h1>
          <span className="text-[10px] text-gray-500 uppercase tracking-widest">
            {isEditMode ? "⚡ Configuration Mode" : "Sync: Aukustin Labs Cloud"}
          </span>
        </div>

        <div className="flex gap-2">
          <button 
            onClick={handleStopAudio} 
            className={`p-3 rounded-xl border transition-all ${isPlaying ? "bg-red-600 border-red-400 animate-pulse shadow-lg shadow-red-500/20" : "bg-gray-900 border-gray-800 text-gray-800"}`}
          >
            <Square size={20} fill="currentColor" />
          </button>
          <button 
            onClick={() => setIsEditMode(!isEditMode)}
            className={`p-3 rounded-xl transition-all ${isEditMode ? "bg-green-500 text-black shadow-lg shadow-green-500/40" : "bg-gray-800 text-gray-400"}`}
          >
            {isEditMode ? <ShieldCheck size={20}/> : <Settings size={20}/>}
          </button>
        </div>
      </header>

      <div className="flex-1 grid grid-cols-2 sm:grid-cols-5 gap-3 pb-6">
        {pads.map((station) => (
          <SoundPad 
            key={station.id} 
            station={station} 
            isEditMode={isEditMode} 
            onUpload={handleUpload}
            onPlay={handlePlay}
            onNameChange={handleNameChange}
          />
        ))}
      </div>
    </main>
  );
}