function paginateText(text, maxChars = 3800) {
    if (!text || text.length <= maxChars) return [text || ''];
    
    const pages = [];
    let currentPos = 0;
    
    while (currentPos < text.length) {
        if (text.length - currentPos <= maxChars) {
            pages.push(text.slice(currentPos));
            break;
        }
        
        let splitPos = currentPos + maxChars;
        // Try to find a paragraph break (\n\n) backwards
        let lastPara = text.lastIndexOf('\n\n', splitPos);
        if (lastPara > currentPos + (maxChars * 0.5)) {
            splitPos = lastPara;
        } else {
             // Fallback to sentence break (. ) backwards
            let lastSentence = text.lastIndexOf('. ', splitPos);
            if (lastSentence > currentPos + (maxChars * 0.5)) {
                splitPos = lastSentence + 1; // Include the dot
            } else {
                 // Fallback to word space
                let lastSpace = text.lastIndexOf(' ', splitPos);
                if (lastSpace > currentPos) {
                   splitPos = lastSpace;
                }
            }
        }
        
        pages.push(text.slice(currentPos, splitPos).trim());
        currentPos = splitPos;
    }
    
    return pages;
}

module.exports = { paginateText };
