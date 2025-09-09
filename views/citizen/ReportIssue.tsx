
import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
// FIX: Removed direct import of submitReport, which is not exported.
import { useApi } from '../../services/api';
import { getCurrentLocation } from '../../services/locationService';
import { playAudioConfirmation } from '../../services/audioService';
import { ReportCategory } from '../../types';
import { MicIcon, MapPinIcon, UploadIcon, CheckCircleIcon, XCircleIcon } from '../../components/icons/LucideIcons';
import Spinner from '../../components/Spinner';
import Alert from '../../components/Alert';

const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
let recognition: any;
if (SpeechRecognition) {
    recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
}

const ReportIssue: React.FC = () => {
    const { user } = useAuth();
    // FIX: Get actions from the API context.
    const { actions } = useApi();
    const navigate = useNavigate();
    const [description, setDescription] = useState('');
    const [photo, setPhoto] = useState<File | null>(null);
    const [photoPreview, setPhotoPreview] = useState<string | null>(null);
    const [location, setLocation] = useState<{ lat: number; long: number } | null>(null);
    const [landmark, setLandmark] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [isListening, setIsListening] = useState(false);
    const [locationStatus, setLocationStatus] = useState<'idle' | 'fetching' | 'success' | 'error'>('idle');
    const [language, setLanguage] = useState('en-IN');
    
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handlePhotoChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        if (event.target.files && event.target.files[0]) {
            const file = event.target.files[0];
            setPhoto(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setPhotoPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleGetLocation = async () => {
        setLocationStatus('fetching');
        try {
            const coords = await getCurrentLocation();
            setLocation(coords);
            setLocationStatus('success');
        } catch (err) {
            setError('Could not get location. Please provide a nearby landmark.');
            setLocationStatus('error');
        }
    };

    useEffect(() => {
        handleGetLocation(); // Auto-fetch location on component mount
    }, []);

    useEffect(() => {
        if (!recognition) return;
        recognition.onresult = (event: any) => {
            const transcript = event.results[0][0].transcript;
            setDescription(transcript);
            setIsListening(false);
        };
        recognition.onerror = (event: any) => { // event is SpeechRecognitionErrorEvent
            let errorMessage = 'Speech recognition failed. Please type instead.';
            switch (event.error) {
                case 'network':
                    errorMessage = 'Network error. Please check your internet connection and try again.';
                    break;
                case 'not-allowed':
                case 'service-not-allowed':
                    errorMessage = 'Microphone access denied. Please allow microphone access in your browser settings.';
                    break;
                case 'no-speech':
                    errorMessage = 'No speech was detected. Please try again.';
                    break;
                case 'audio-capture':
                    errorMessage = 'Microphone not found. Please ensure a microphone is connected.';
                    break;
                default:
                    // Keep the generic message for other errors
                    break;
            }
            console.error('Speech recognition error:', event.error);
            setError(errorMessage);
            setIsListening(false);
        };
        recognition.onend = () => {
            setIsListening(false);
        };
    }, []);


    const toggleListen = () => {
        if (!recognition) {
            setError("Voice input is not supported on this browser.");
            return;
        }
        if (isListening) {
            recognition.stop();
        } else {
            setError(''); // Clear previous errors
            recognition.lang = language;
            recognition.start();
        }
        setIsListening(!isListening);
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!description || !photo || (!location && !landmark) || !user) {
            setError('Please fill all fields, upload a photo, and ensure location is enabled or a landmark is provided.');
            return;
        }

        setIsSubmitting(true);
        setError('');

        try {
            // FIX: Use actions.submitReport from context and pass correct arguments.
            await actions.submitReport({
                citizen_id: user.id,
                description,
                category: ReportCategory.OTHER, // Category will be set by AI backend
                photoFile: photo,
                location_lat: location?.lat || 0,
                location_long: location?.long || 0,
                landmark: landmark,
            }, user);
            const confirmationText = language === 'hi-IN' 
                ? 'आपका मुद्दा सफलतापूर्वक दर्ज कर लिया गया है।' 
                : 'Your issue has been submitted successfully.';
            playAudioConfirmation(confirmationText, language);
            navigate('/citizen/my-reports');
        } catch (err) {
            setError('Failed to submit report. Please try again.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">Upload Photo</label>
                <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoChange}
                    ref={fileInputRef}
                    className="hidden"
                />
                <div 
                    onClick={() => fileInputRef.current?.click()}
                    className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-jharkhand-green"
                >
                    {photoPreview ? (
                        <img src={photoPreview} alt="Preview" className="mx-auto h-40 rounded-md" />
                    ) : (
                        <div className="flex flex-col items-center text-gray-500">
                            <UploadIcon className="w-12 h-12 mb-2" />
                            <p>Tap to upload or take a photo</p>
                        </div>
                    )}
                </div>
            </div>

            <div>
                 <div className="flex justify-between items-center mb-2">
                    <label htmlFor="description" className="block text-lg font-semibold text-gray-700">Describe the Issue</label>
                    <select value={language} onChange={e => setLanguage(e.target.value)} className="text-sm border-gray-300 rounded-md">
                        <option value="en-IN">English</option>
                        <option value="hi-IN">हिन्दी</option>
                    </select>
                 </div>
                 <div className="relative">
                    <textarea
                        id="description"
                        rows={4}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Tell us what's wrong..."
                        className="w-full p-2 border border-gray-300 rounded-md focus:ring-jharkhand-green focus:border-jharkhand-green pr-12"
                        required
                    />
                    <button type="button" onClick={toggleListen} className={`absolute top-2 right-2 p-2 rounded-full ${isListening ? 'bg-red-500 text-white animate-pulse' : 'bg-jharkhand-green text-white'}`}>
                        <MicIcon className="w-5 h-5" />
                    </button>
                 </div>
            </div>
            
            <div>
                <label className="block text-lg font-semibold text-gray-700 mb-2">Location</label>
                <div className="flex items-center space-x-3 bg-white p-3 rounded-lg border">
                    <MapPinIcon className="w-6 h-6 text-jharkhand-green" />
                    <div className="flex-grow">
                        {locationStatus === 'fetching' && <p className="text-gray-500">Getting location...</p>}
                        {locationStatus === 'success' && location && <p className="text-green-600 font-medium">Location captured</p>}
                        {locationStatus === 'error' && <p className="text-red-500">Failed to get location.</p>}
                        {locationStatus === 'idle' && <p className="text-gray-500">Waiting for location...</p>}
                    </div>
                     {locationStatus === 'fetching' && <Spinner size="sm"/>}
                     {locationStatus === 'success' && <CheckCircleIcon className="w-6 h-6 text-green-500"/>}
                     {locationStatus === 'error' && <XCircleIcon className="w-6 h-6 text-red-500"/>}
                </div>
                 {locationStatus === 'error' && (
                    <div className="mt-4">
                        <label htmlFor="landmark" className="block text-sm font-medium text-gray-700">Nearby Landmark</label>
                        <input
                            id="landmark"
                            type="text"
                            value={landmark}
                            onChange={(e) => setLandmark(e.target.value)}
                            placeholder="e.g., Near the main market post office"
                            className="mt-1 block w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-jharkhand-green focus:border-jharkhand-green"
                            required
                        />
                    </div>
                )}
            </div>

            {error && <Alert message={error} onClose={() => setError('')} />}

            <button
                type="submit"
                disabled={isSubmitting || !description || !photo || (!location && !landmark)}
                className="w-full bg-jharkhand-saffron text-white font-bold py-4 px-4 rounded-lg text-xl flex items-center justify-center disabled:bg-gray-400 disabled:cursor-not-allowed"
            >
                {isSubmitting ? <Spinner /> : 'Submit Report'}
            </button>
        </form>
    );
};

export default ReportIssue;
