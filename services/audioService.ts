
export const playAudioConfirmation = (text: string, lang: string = 'en-IN') => {
    try {
        if ('speechSynthesis' in window) {
            const utterance = new SpeechSynthesisUtterance(text);
            utterance.lang = lang;
            utterance.rate = 0.9;
            window.speechSynthesis.speak(utterance);
        } else {
            console.warn('Speech synthesis not supported in this browser.');
        }
    } catch (error) {
        console.error('Error playing audio confirmation:', error);
    }
};
