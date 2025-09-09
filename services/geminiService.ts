
import { GoogleGenAI, Type } from "@google/genai";
import { ReportCategory, Department, User } from '../types';

// IMPORTANT: This key is managed externally. Do not hardcode or expose it.
const API_KEY = process.env.API_KEY;

if (!API_KEY) {
    console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY! });

const fileToGenerativePart = (file: File) => {
  return new Promise<{ inlineData: { data: string; mimeType: string; } }>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') {
        return reject(new Error('Failed to read file as base64 string.'));
      }
      const base64Data = reader.result.split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type,
        },
      });
    };
    reader.onerror = (error) => reject(error);
    reader.readAsDataURL(file);
  });
};


export const analyzeIssue = async (
    description: string, 
    imageFile: File | null,
    departments: Department[],
    staff: User[]
): Promise<{ category: ReportCategory, priority: 'Low' | 'Medium' | 'High', department: string, suggestedStaffId: string | null }> => {
    
    const fallbackResult = () => {
        const categories = Object.values(ReportCategory);
        const randomCategory = categories[Math.floor(Math.random() * categories.length)];
        const randomDept = departments[Math.floor(Math.random() * departments.length)]?.name || 'N/A';
        const randomStaff = staff[Math.floor(Math.random() * staff.length)]?.id || null;
        return { category: randomCategory, priority: 'Medium' as const, department: randomDept, suggestedStaffId: randomStaff };
    }

    if (!API_KEY) {
        console.log("No API key, returning mock AI analysis.");
        await new Promise(res => setTimeout(res, 1000));
        return fallbackResult();
    }

    try {
        const departmentNames = departments.map(d => d.name).join(', ');
        const staffList = staff.map(s => `ID: ${s.id}, Name: ${s.name}, Email: ${s.email} (likely handles ${s.email?.split('@')[0].split('.')[1]} issues)`).join('; ');

        const textPart = { text: `Analyze the following civic issue report.
        1.  Categorize it into one of the following: ${Object.values(ReportCategory).join(', ')}.
        2.  Assess its priority as 'Low', 'Medium', or 'High'. High priority issues involve safety risks (e.g., exposed wires), public health concerns (e.g., large garbage piles), or major service disruptions.
        3.  Suggest the most relevant government department from this list: ${departmentNames}.
        4.  Based on the department, suggest the most relevant staff member to assign this to from the following list: ${staffList}. Return only their ID.
        
        Report Description: "${description}"
        
        Respond with a JSON object.`};

        const imagePart = imageFile ? await fileToGenerativePart(imageFile) : null;
        
        const contents = { parts: imagePart ? [textPart, imagePart] : [textPart] };

        const response = await ai.models.generateContent({
            model: "gemini-2.5-flash",
            contents: contents,
            config: {
                responseMimeType: "application/json",
                responseSchema: {
                    type: Type.OBJECT,
                    properties: {
                        category: { type: Type.STRING, enum: Object.values(ReportCategory) },
                        priority: { type: Type.STRING, enum: ['Low', 'Medium', 'High'] },
                        department: { type: Type.STRING, description: "The suggested government department." },
                        suggestedStaffId: { type: Type.STRING, description: "The ID of the suggested staff member." }
                    },
                },
            },
        });
        
        const jsonText = response.text.trim();
        const result = JSON.parse(jsonText);
        
        return {
            category: result.category as ReportCategory,
            priority: result.priority as 'Low' | 'Medium' | 'High',
            department: result.department as string,
            suggestedStaffId: result.suggestedStaffId as string,
        };

    } catch (error) {
        console.error("Error analyzing issue with Gemini:", error);
        return fallbackResult();
    }
};