export type Item = {
  id: string;
  value: number;
  label?: string; // For duplicates (e.g. 4a, 4b)
};

export type AlgorithmVariant = 'naive' | 'optimized' | 'last-swap';

export type StepState = {
  array: Item[];
  comparing: [number, number] | null;
  swapped: boolean; // did a swap just happen here?
  isSorted: boolean; // is the whole array confirmed sorted?
  scanIndex: number;
  passBoundary: number; // For last-swap optimization
  lastSwapIndex: number; // within current pass
  passNumber: number;
  sortedSuffixCount: number;
  explanation: string;
  swapOccurredInPass: boolean;
  totalComparisons: number;
  totalSwaps: number;
  pseudocodeLine: number;
};

export function copyArray(arr: Item[]): Item[] {
  return arr.map(a => ({ ...a }));
}

export function runBubbleSort(initialArray: Item[], variant: AlgorithmVariant): StepState[] {
  const steps: StepState[] = [];
  let arr = copyArray(initialArray);
  const n = arr.length;
  
  let totalComparisons = 0;
  let totalSwaps = 0;
  
  let passNumber = 1;
  // let isSorted = false;
  
  let boundary = n - 1; // Unsorted boundary
  
  let currentSortedSuffixCount = 0;

  // Add initial state
  steps.push({
    array: copyArray(arr),
    comparing: null,
    swapped: false,
    isSorted: true, // Will re-eval
    scanIndex: -1,
    passBoundary: boundary,
    lastSwapIndex: -1,
    passNumber: 0,
    sortedSuffixCount: 0,
    explanation: `Starting ${variant} Bubble Sort.`,
    swapOccurredInPass: false,
    totalComparisons: 0,
    totalSwaps: 0,
    pseudocodeLine: 1
  });

  // Base logic for all three variants
  let lastSwapRecorded = -1;

  for (let i = 0; i < n - 1; i++) {
    let swappedInPass = false;
    lastSwapRecorded = 0;
    
    steps.push({
      array: copyArray(arr), comparing: null, swapped: false, isSorted: false,
      scanIndex: 0, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
      passNumber, sortedSuffixCount: currentSortedSuffixCount,
      explanation: `Beginning Pass ${passNumber}. Scanning up to index ${boundary}.`,
      swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 2
    });

    for (let j = 0; j < boundary; j++) {
      totalComparisons++;
      
      const v1 = arr[j];
      const v2 = arr[j+1];
      const label1 = v1.label || v1.value;
      const label2 = v2.label || v2.value;

      let exp = `Comparing indices ${j} and ${j+1}: ${label1} and ${label2}. `;
      const needsSwap = v1.value > v2.value;
      if (needsSwap) {
        exp += `Since ${label1} > ${label2}, they are out of order. Will swap.`;
      } else {
        exp += `Since ${label1} <= ${label2}, they are in correct relative order. No swap needed.`;
      }

      steps.push({
        array: copyArray(arr),
        comparing: [j, j+1],
        swapped: false,
        isSorted: false,
        scanIndex: j,
        passBoundary: boundary,
        lastSwapIndex: lastSwapRecorded,
        passNumber,
        sortedSuffixCount: currentSortedSuffixCount,
        explanation: exp,
        swapOccurredInPass: swappedInPass,
        totalComparisons,
        totalSwaps,
        pseudocodeLine: 3
      });

      if (needsSwap) {
        totalSwaps++;
        swappedInPass = true;
        lastSwapRecorded = j;
        
        // perform swap
        arr[j] = v2;
        arr[j+1] = v1;

        steps.push({
          array: copyArray(arr),
          comparing: [j, j+1],
          swapped: true,
          isSorted: false,
          scanIndex: j,
          passBoundary: boundary,
          lastSwapIndex: lastSwapRecorded,
          passNumber,
          sortedSuffixCount: currentSortedSuffixCount,
          explanation: `Swapped ${label1} and ${label2}.`,
          swapOccurredInPass: swappedInPass,
          totalComparisons,
          totalSwaps,
          pseudocodeLine: 4
        });
      }
    }

    if (variant === 'naive') {
      currentSortedSuffixCount++;
      boundary--;
      steps.push({
        array: copyArray(arr), comparing: null, swapped: false, isSorted: false,
        scanIndex: boundary, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
        passNumber, sortedSuffixCount: currentSortedSuffixCount,
        explanation: `Pass ${passNumber} complete. Array suffix confirmed up to ${boundary}.`,
        swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 5
      });
    } else if (variant === 'optimized') {
      currentSortedSuffixCount++;
      boundary--;
      if (!swappedInPass) {
        
        steps.push({
          array: copyArray(arr), comparing: null, swapped: false, isSorted: true,
          scanIndex: boundary, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
          passNumber, sortedSuffixCount: n,
          explanation: `Pass ${passNumber} complete with 0 swaps! Array is already sorted, stopping early.`,
          swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 6
        });
        break;
      }
      steps.push({
        array: copyArray(arr), comparing: null, swapped: false, isSorted: false,
        scanIndex: boundary, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
        passNumber, sortedSuffixCount: currentSortedSuffixCount,
        explanation: `Pass ${passNumber} complete. Array suffix confirmed.`,
        swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 5
      });
    } else if (variant === 'last-swap') {
      if (!swappedInPass) {
        
        steps.push({
          array: copyArray(arr), comparing: null, swapped: false, isSorted: true,
          scanIndex: boundary, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
          passNumber, sortedSuffixCount: n,
          explanation: `Pass ${passNumber} complete with 0 swaps. Array is fully sorted.`,
          swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 6
        });
        break;
      }
      boundary = lastSwapRecorded;
      currentSortedSuffixCount = n - boundary - 1; // calculate how many are guaranteed fixed
      steps.push({
        array: copyArray(arr), comparing: null, swapped: false, isSorted: false,
        scanIndex: boundary, passBoundary: boundary, lastSwapIndex: lastSwapRecorded,
        passNumber, sortedSuffixCount: currentSortedSuffixCount,
        explanation: `Pass ${passNumber} complete. Last swap was at index ${lastSwapRecorded}, so all elements after it are strictly sorted.`,
        swapOccurredInPass: swappedInPass, totalComparisons, totalSwaps, pseudocodeLine: 5
      });
    }
    
    passNumber++;
  }

  steps.push({
    array: copyArray(arr),
    comparing: null,
    swapped: false,
    isSorted: true,
    scanIndex: -1,
    passBoundary: boundary,
    lastSwapIndex: lastSwapRecorded,
    passNumber,
    sortedSuffixCount: n,
    explanation: `Bubble Sort is complete! Data is fully sorted.`,
    swapOccurredInPass: false,
    totalComparisons,
    totalSwaps,
    pseudocodeLine: 7
  });

  return steps;
}
