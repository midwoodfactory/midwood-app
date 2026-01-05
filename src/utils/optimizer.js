/**
 * Calculates the optimal cutting layout for linear materials (Bin Packing).
 */
export function optimizeLinear(cuts, stockLength) {
    const sortedCuts = [...cuts].sort((a, b) => b - a);
    const bars = [];

    for (const cut of sortedCuts) {
        let bestBarIndex = -1;
        let minRemaining = stockLength + 1;

        for (let i = 0; i < bars.length; i++) {
            if (bars[i].remaining >= cut && bars[i].remaining < minRemaining) {
                minRemaining = bars[i].remaining;
                bestBarIndex = i;
            }
        }

        if (bestBarIndex !== -1) {
            bars[bestBarIndex].cuts.push(cut);
            bars[bestBarIndex].remaining -= cut;
        } else {
            // Check if cut is larger than stock
            if (cut > stockLength) {
                // Special case: oversize cut. Need multiple bars or custom. 
                // For simplicity, we'll mark it as needing 1 bar per oversized part (assuming join) or throw warning.
                // Here we just add a "special" bar that is technically negative remaining to indicate issue.
                bars.push({
                    remaining: stockLength - cut,
                    cuts: [cut],
                    oversize: true
                });
            } else {
                bars.push({
                    remaining: stockLength - cut,
                    cuts: [cut]
                });
            }
        }
    }

    return {
        totalUnits: bars.length,
        items: bars // renamed from layout for consistency
    };
}

/**
 * Calculates area and checks estimation for sheets.
 * This is a simplification; true 2D nesting is complex.
 * We will calculate total area needed vs area of sheet, plus a waste factor.
 */
export function optimizeSheet(pieces, stockWidth, stockLength) {
    const totalAreaNeeded = pieces.reduce((acc, p) => acc + (p.l * p.w), 0);
    const stockArea = stockWidth * stockLength;

    // Assume 20% waste for cuts
    const wasteFactor = 1.2;
    const sheetsEst = Math.ceil((totalAreaNeeded * wasteFactor) / stockArea);

    console.log(totalAreaNeeded, stockArea, sheetsEst);

    return {
        totalUnits: Math.max(1, sheetsEst), // At least 1 if there are pieces
        totalAreaUsed: totalAreaNeeded,
        stockArea: stockArea
    };
}
