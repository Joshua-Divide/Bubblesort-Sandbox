import { useState, useEffect } from 'react';
import { runBubbleSort, StepState, Item, AlgorithmVariant } from './core/engine';
import { 
  Play, Pause, SkipForward, SkipBack, RotateCcw, 
  Settings2, Shuffle, CheckCircle, Info 
} from 'lucide-react';

const DEFAULTS = {
  speedMs: 300,
  arraySize: 10,
};

function generateArray(size: number, type: 'random' | 'almost' | 'reverse' | 'duplicates'): Item[] {
  let arr: Item[] = [];
  if (type === 'random') {
    for (let i = 0; i < size; i++) arr.push({ id: Math.random().toString(), value: Math.floor(Math.random() * 90) + 10 });
  } else if (type === 'almost') {
    for (let i = 0; i < size; i++) arr.push({ id: Math.random().toString(), value: (i + 1) * 10 });
    // swap a pair
    if (size > 2) {
      const idx = Math.floor(Math.random() * (size - 2));
      const temp = arr[idx];
      arr[idx] = arr[idx + 1];
      arr[idx + 1] = temp;
    }
  } else if (type === 'reverse') {
    for (let i = 0; i < size; i++) arr.push({ id: Math.random().toString(), value: (size - i) * 10 });
  } else if (type === 'duplicates') {
    const vals = [40, 20, 40, 10, 40];
    const letters = ['a', '', 'b', '', 'c'];
    for (let i = 0; i < size; i++) {
       const v = vals[i % vals.length];
       const l = letters[i % vals.length];
       arr.push({ id: Math.random().toString(), value: v, label: l ? `${v/10}${l}` : `${v/10}` });
    }
  }
  return arr;
}

export default function App() {
  const [arrayInput, setArrayInput] = useState<Item[]>(() => generateArray(DEFAULTS.arraySize, 'random'));
  const [variant, setVariant] = useState<AlgorithmVariant>('optimized');
  
  const [steps, setSteps] = useState<StepState[]>([]);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackSpeed, setPlaybackSpeed] = useState(DEFAULTS.speedMs);
  
  // Create traces whenever input array or variant changes
  useEffect(() => {
    setSteps(runBubbleSort(arrayInput, variant));
    setCurrentStepIndex(0);
    setIsPlaying(false);
  }, [arrayInput, variant]);

  useEffect(() => {
    let timer: any;
    if (isPlaying && currentStepIndex < steps.length - 1) {
      timer = setTimeout(() => {
        setCurrentStepIndex(prev => prev + 1);
      }, playbackSpeed);
    } else if (currentStepIndex >= steps.length - 1) {
      setIsPlaying(false);
    }
    return () => clearTimeout(timer);
  }, [isPlaying, currentStepIndex, steps, playbackSpeed]);

  const currentStep = steps[currentStepIndex];

  if (!currentStep) return <div className="text-white bg-dark-900 min-h-screen flex items-center justify-center">Loading Engine...</div>;

  const n = currentStep.array.length;

  return (
    <div className="min-h-screen flex flex-col bg-dark-900 text-slate-300 font-sans">
      <header className="flex items-center justify-between p-4 border-b border-dark-700 bg-dark-800 shrink-0">
        <h1 className="text-2xl font-bold font-mono tracking-tight text-white flex items-center gap-2">
          <Settings2 className="w-6 h-6 text-blue-400" /> 
          Bubble Sort Sandbox
        </h1>
        <div className="flex gap-4">
          <select 
            value={variant}
            onChange={(e) => setVariant(e.target.value as AlgorithmVariant)}
            className="bg-dark-700 border border-dark-600 rounded px-3 py-1 outline-none focus:border-blue-500 font-medium text-sm text-white"
          >
            <option value="naive">Naive Bubble Sort</option>
            <option value="optimized">Optimized (Early Stop)</option>
            <option value="last-swap">Last-Swap Boundary</option>
          </select>
        </div>
      </header>

      <main className="flex-1 flex overflow-hidden">
        {/* Left canvas */}
        <section className="flex-1 flex flex-col relative border-r border-dark-700 bg-dark-900">
          
          {/* Main Visualization */}
          <div className="flex-1 flex items-end justify-center p-8 gap-1 md:gap-2 lg:gap-4 overflow-hidden">
            {currentStep.array.map((item, idx) => {
              const isComparing = currentStep.comparing?.includes(idx);
              const isSwapped = isComparing && currentStep.swapped;
              const isSortedSuffix = idx >= (n - currentStep.sortedSuffixCount);
              
              let barColor = "bg-slate-600";
              let shadow = "";

              if (isSortedSuffix) {
                barColor = "bg-emerald-600";
                shadow = "shadow-[0_0_10px_rgba(5,150,105,0.4)]";
              } else if (isSwapped) {
                barColor = "bg-rose-500";
                shadow = "shadow-[0_0_15px_rgba(244,63,94,0.6)] z-10 scale-105";
              } else if (isComparing) {
                barColor = "bg-blue-400";
                shadow = "shadow-[0_0_15px_rgba(96,165,250,0.6)] z-10 scale-[1.02]";
              }

              const heightPx = Math.max(item.value * 4, 30);

              return (
                <div key={item.id} className="flex flex-col items-center flex-1 max-w-[80px] group transition-all duration-300">
                  <div className={`text-sm md:text-base font-bold mb-2 transition-opacity ${isComparing ? 'text-white opacity-100' : 'text-slate-400 opacity-60 group-hover:opacity-100'}`}>
                    {item.label || item.value}
                  </div>
                  <div 
                    className={`w-full rounded-t-sm transition-all duration-300 relative ${barColor} ${shadow}`}
                    style={{ height: `${heightPx}px` }}
                  >
                  </div>
                  <div className="text-xs md:text-sm mt-3 text-slate-500 font-mono">{idx}</div>
                </div>
              );
            })}
          </div>

          {/* Controls Bar */}
          <div className="h-24 border-t border-dark-700 bg-dark-800 flex items-center justify-between px-6 shrink-0 relative z-20 shadow-[-10px_0_20px_rgba(0,0,0,0.5)]">
            <div className="flex items-center gap-2">
              <button title="Restart" onClick={() => setCurrentStepIndex(0)} className="p-2 hover:bg-dark-700 rounded-full text-slate-400 hover:text-white transition">
                <RotateCcw className="w-5 h-5"/>
              </button>
              <button 
                title="Step Back"
                onClick={() => setCurrentStepIndex(Math.max(0, currentStepIndex - 1))}
                className="p-2 hover:bg-dark-700 rounded-full text-slate-400 hover:text-white transition"
              >
                <SkipBack className="w-5 h-5"/>
              </button>
              <button 
                title={isPlaying ? "Pause" : "Play"}
                onClick={() => setIsPlaying(!isPlaying)}
                className="p-3 mx-2 bg-blue-600 hover:bg-blue-500 text-white rounded-full flex items-center justify-center transition shadow-lg shadow-blue-900/50"
              >
                {isPlaying ? <Pause className="w-6 h-6"/> : <Play className="w-6 h-6 fill-current ml-1"/>}
              </button>
              <button 
                title="Step Forward"
                onClick={() => setCurrentStepIndex(Math.min(steps.length - 1, currentStepIndex + 1))}
                className="p-2 hover:bg-dark-700 rounded-full text-slate-400 hover:text-white transition"
              >
                <SkipForward className="w-5 h-5"/>
              </button>
            </div>

            <div className="flex-1 max-w-2xl mx-8 relative flex items-center gap-4">
               <span className="text-xs font-mono text-slate-400 w-12 text-right">{currentStepIndex}</span>
               <input 
                 type="range" 
                 min="0" 
                 max={steps.length - 1} 
                 value={currentStepIndex}
                 onChange={(e) => {
                   setCurrentStepIndex(parseInt(e.target.value, 10));
                   setIsPlaying(false);
                 }}
                 className="flex-1 h-1.5 bg-dark-600 rounded-lg appearance-none cursor-pointer accent-blue-500"
               />
               <span className="text-xs font-mono text-slate-400 w-12">{steps.length - 1}</span>
            </div>

            <div className="flex items-center gap-2 text-sm bg-dark-900 px-3 py-1.5 rounded border border-dark-700">
               <label className="text-slate-400 font-medium">Speed:</label>
               <select 
                 value={playbackSpeed}
                 onChange={(e) => setPlaybackSpeed(Number(e.target.value))}
                 className="bg-transparent border-none outline-none cursor-pointer text-white font-medium"
               >
                 <option value={800}>0.5x Slow</option>
                 <option value={400}>1.0x Normal</option>
                 <option value={150}>2.0x Fast</option>
                 <option value={40}>4.0x Max</option>
               </select>
            </div>
          </div>
        </section>

        {/* Right Sidebar */}
        <aside className="w-96 flex flex-col bg-dark-800 overflow-y-auto no-scrollbar border-l border-dark-900 shadow-xl z-30">
          <div className="max-h-64 p-6 border-b border-dark-700 border-t-4 border-t-blue-500 bg-dark-800 shrink-0 shadow-sm relative z-20">
             <h2 className="text-sm uppercase tracking-wider font-bold text-slate-400 mb-3 flex items-center gap-2">
               <Info className="w-4 h-4 text-blue-400"/> Live Insight
             </h2>
             <p className="text-white leading-relaxed text-base min-h-[4rem] font-medium">
               {currentStep.explanation}
             </p>
          </div>

          <div className="p-6 border-b border-dark-700 bg-dark-800 grid grid-cols-2 gap-4 shrink-0">
             <div className="bg-dark-900 p-4 rounded-xl border border-dark-700 flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Comparisons</span>
                <span className="text-3xl font-mono text-blue-400">{currentStep.totalComparisons}</span>
             </div>
             <div className="bg-dark-900 p-4 rounded-xl border border-dark-700 flex flex-col items-center justify-center text-center shadow-inner">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-1">Swaps</span>
                <span className="text-3xl font-mono text-rose-400">{currentStep.totalSwaps}</span>
             </div>
             <div className="bg-dark-900 p-4 rounded-xl border border-dark-700 flex flex-col col-span-2 items-center justify-center">
                <span className="text-[10px] text-slate-500 uppercase font-bold tracking-widest mb-2">Algorithm Status</span>
                <div className="flex items-center gap-2">
                   {currentStep.isSorted ? 
                     <span className="text-emerald-400 font-bold flex items-center gap-2 text-lg"><CheckCircle className="w-5 h-5"/> Complete & Sorted</span> : 
                     <span className="text-slate-200 font-medium flex items-center gap-2">
                       <span className="animate-pulse w-2 h-2 rounded-full bg-amber-500 block"></span>
                       Sorting (Pass {currentStep.passNumber})
                     </span>
                   }
                </div>
             </div>
          </div>

          <div className="p-6 border-b border-dark-700 shrink-0">
             <h3 className="text-xs font-bold text-slate-500 mb-3 uppercase tracking-widest">Sandbox Input</h3>
             <div className="grid grid-cols-2 gap-2">
               <button onClick={() => setArrayInput(generateArray(DEFAULTS.arraySize, 'random'))} className="py-2.5 px-3 bg-dark-700 hover:bg-dark-600 rounded text-sm font-medium text-left flex items-center justify-between transition text-slate-200 border border-dark-600">
                 Random <Shuffle className="w-3 h-3 text-slate-400"/>
               </button>
               <button onClick={() => setArrayInput(generateArray(DEFAULTS.arraySize, 'almost'))} className="py-2.5 px-3 bg-dark-700 hover:bg-dark-600 rounded text-sm font-medium text-left transition text-slate-200 border border-dark-600">
                 Nearly Sorted
               </button>
               <button onClick={() => setArrayInput(generateArray(DEFAULTS.arraySize, 'reverse'))} className="py-2.5 px-3 bg-dark-700 hover:bg-dark-600 rounded text-sm font-medium text-left transition text-slate-200 border border-dark-600">
                 Reverse
               </button>
               <button onClick={() => setArrayInput(generateArray(DEFAULTS.arraySize, 'duplicates'))} className="py-2.5 px-3 bg-dark-700 hover:bg-dark-600 rounded text-sm font-medium text-left transition text-slate-200 border border-dark-600">
                 Stability Demo
               </button>
             </div>
          </div>

          <div className="p-6 flex-1 pb-12">
            <h3 className="text-xs font-bold text-slate-500 mb-4 uppercase tracking-widest">Educational Notes</h3>
            <div className="bg-dark-900 rounded p-4 border border-dark-700 mb-4">
              <h4 className="text-sm font-bold text-white mb-2">{variant.charAt(0).toUpperCase() + variant.slice(1)} Mode</h4>
              {variant === 'naive' && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  The standard version. It blindly checks every adjacent pair up to the unsorted boundary. Even if the array becomes sorted early, it keeps looping until all passes are done.
                </p>
              )}
              {variant === 'optimized' && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Uses a <strong>swap flag</strong>. If a full pass finishes without any swaps, the algorithm mathematically guarantees the array is sorted and terminates early!
                </p>
              )}
              {variant === 'last-swap' && (
                <p className="text-xs text-slate-400 leading-relaxed">
                  Tracks the <strong>last true swap index</strong>. In the next pass, the algorithm only scans up to this index, because all items after it must already be properly ranked. Highly efficient.
                </p>
              )}
            </div>
            
            <div className="bg-dark-900 rounded p-4 border border-dark-700">
              <h4 className="text-sm font-bold text-white mb-2">Stability Demonstration</h4>
              <p className="text-xs text-slate-400 leading-relaxed">
                Click <strong>"Stability Demo"</strong> above. Look at identical values like <code>4a</code> and <code>4b</code>. Because Bubble Sort only swaps if the left value is <em>strictly greater</em> than the right, equal elements will never swap. Thus, their relative order is always preserved!
              </p>
            </div>
          </div>
        </aside>
      </main>
    </div>
  );
}